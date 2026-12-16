"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, LoaderCircle, UploadCloud } from "lucide-react";

type UploadSession = {
  videoId: string;
  uploadToken: string;
  chunkUrl: string;
  completeUrl: string;
  statusUrl: string;
  canonicalUrl: string;
  maxChunkBytes?: number;
};

type ApiError = { error?: string };

const VIDEO_EXTENSION = /\.(4mv|amv|avi|flv|m4p|m4v|mkv|mov|mp4|mpeg|mpg|mxf|ogg|ts|vod|webm|wmv)$/i;
const DEFAULT_CHUNK_SIZE = 20 * 1024 * 1024; // 20 MB per chunk (aman di bawah batas 100 MB Cloudflare)

async function uploadChunkWithRetry(url: string, token: string, chunk: Blob, maxRetries = 4) {
  let attempt = 0;
  while (true) {
    try {
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "X-Upload-Token": token,
          "Content-Type": "application/octet-stream",
        },
        body: chunk,
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as ApiError;
        throw new Error(body.error || `Gagal unggah chunk (HTTP ${res.status})`);
      }
      return;
    } catch (err) {
      attempt += 1;
      if (attempt >= maxRetries) throw err;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
    }
  }
}

export function BunnyVideoUploader({ defaultValue = "" }: { defaultValue?: string | null }) {
  const inputId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState(defaultValue ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(defaultValue ? "Video terhubung" : "Belum ada video");
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const blockSubmitDuringUpload = (event: SubmitEvent) => {
      if (!uploading) return;
      event.preventDefault();
      setHasError(true);
      setMessage("Tunggu sampai upload & enkripsi video selesai");
    };
    form.addEventListener("submit", blockSubmitDuringUpload);
    return () => form.removeEventListener("submit", blockSubmitDuringUpload);
  }, [uploading]);

  function selectFile(selected: File | null) {
    setHasError(false);
    setProgress(0);
    if (!selected) {
      setFile(null);
      setMessage(videoUrl ? "Video terhubung" : "Belum ada video");
      return;
    }
    if (!selected.type.startsWith("video/") && !VIDEO_EXTENSION.test(selected.name)) {
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setHasError(true);
      setMessage("Format file video tidak didukung");
      return;
    }
    setFile(selected);
    setMessage(selected.name);
  }

  async function startUpload() {
    if (!file || uploading) return;
    setUploading(true);
    setHasError(false);
    setProgress(0);
    setMessage("Menyiapkan sesi upload terenkripsi...");

    try {
      const form = rootRef.current?.closest("form");
      const lessonTitle = form ? String(new FormData(form).get("title") ?? "").trim() : "";

      const initRes = await fetch("/api/admin/video-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: lessonTitle || file.name.replace(/\.[^.]+$/, ""),
          filename: file.name,
        }),
      });
      const session = (await initRes.json().catch(() => ({}))) as UploadSession & ApiError;
      if (!initRes.ok || !session.videoId) {
        throw new Error(session.error || "Upload tidak dapat dimulai");
      }

      const chunkSize = Math.min(DEFAULT_CHUNK_SIZE, session.maxChunkBytes || DEFAULT_CHUNK_SIZE);
      let offset = 0;
      while (offset < file.size) {
        const end = Math.min(offset + chunkSize, file.size);
        const slice = file.slice(offset, end);
        await uploadChunkWithRetry(`${session.chunkUrl}?offset=${offset}`, session.uploadToken, slice);
        offset = end;
        const pct = Math.round((offset / file.size) * 100);
        setProgress(pct);
        setMessage(`Mengunggah ${pct}%`);
      }

      setMessage("Memproses enkripsi HLS AES-128 di server...");
      const completeRes = await fetch(session.completeUrl, {
        method: "POST",
        headers: {
          "X-Upload-Token": session.uploadToken,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });
      if (!completeRes.ok) {
        const body = (await completeRes.json().catch(() => ({}))) as ApiError;
        throw new Error(body.error || "Gagal memicu enkripsi video");
      }

      // Poll status sampai siap (maks ~5 menit untuk video panjang)
      let ready = false;
      for (let i = 0; i < 200; i += 1) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const stRes = await fetch(session.statusUrl, {
          headers: { "X-Upload-Token": session.uploadToken },
          cache: "no-store",
        });
        if (!stRes.ok) continue;
        const st = (await stRes.json().catch(() => ({}))) as { status?: string; error?: string };
        if (st.status === "ready") {
          ready = true;
          break;
        }
        if (st.status === "error") {
          throw new Error(st.error || "Gagal mengenkripsi video di server");
        }
      }

      setVideoUrl(session.canonicalUrl);
      setProgress(100);
      setUploading(false);
      setHasError(false);
      setMessage(ready ? "Video terenkripsi siap diputar (jangan lupa klik Simpan)" : "Upload selesai, enkripsi berjalan di latar belakang");
    } catch (error) {
      setUploading(false);
      setHasError(true);
      setMessage(error instanceof Error ? error.message : "Upload video gagal");
    }
  }

  return (
    <div ref={rootRef} className="bunny-upload-field span-2">
      <div className="bunny-upload-head">
        <span>Video Server Mentari (HLS AES-128)</span>
        <strong className={hasError ? "is-error" : videoUrl ? "is-connected" : ""}>
          {uploading ? <LoaderCircle size={14} className="spin" /> : videoUrl ? <CheckCircle2 size={14} /> : null}
          {message}
        </strong>
      </div>
      <div className="bunny-upload-controls">
        <label htmlFor={inputId} className="bunny-file-picker">
          <UploadCloud size={19} />
          <span>{file ? file.name : videoUrl ? "Pilih video pengganti" : "Pilih file video"}</span>
        </label>
        <input
          ref={fileRef}
          id={inputId}
          type="file"
          accept="video/*,.mkv,.m4v,.4mv,.amv,.mxf,.ts,.vod"
          disabled={uploading}
          onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
        />
        <button type="button" className="button button-dark" disabled={!file || uploading} onClick={startUpload}>
          {uploading ? <LoaderCircle size={17} className="spin" /> : <UploadCloud size={17} />}
          {uploading ? "Memproses" : "Upload video"}
        </button>
      </div>
      {(uploading || progress > 0) && (
        <div className="bunny-upload-progress" role="progressbar" aria-label="Progres upload video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
      <label className="bunny-url-fallback">
        URL Video Terenkripsi
        <input
          name="videoUrl"
          type="url"
          value={videoUrl}
          onChange={(event) => setVideoUrl(event.target.value)}
          placeholder="https://stream.lpkpmentari.id/play/vid_.../index.m3u8"
        />
      </label>
    </div>
  );
}
