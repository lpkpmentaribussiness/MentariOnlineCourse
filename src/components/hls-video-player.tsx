"use client";

import { useEffect, useRef, useState } from "react";
import Hls, {
  type Loader,
  type LoaderCallbacks,
  type LoaderConfiguration,
  type LoaderContext,
  type LoaderStats,
} from "hls.js";
import { AlertCircle, ShieldCheck } from "lucide-react";

type HlsVideoPlayerProps = {
  manifestUrl: string;
  streamToken: string;
  safariFallbackUrl?: string;
  title: string;
  watermarkText?: string;
};

const WATERMARK_POSITIONS = [
  { top: "12%", left: "8%" },
  { top: "16%", right: "10%" },
  { bottom: "20%", left: "10%" },
  { bottom: "22%", right: "12%" },
  { top: "45%", left: "32%" },
] as const;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

async function unwrapPayload(wrapped: Uint8Array, tokenStr: string): Promise<Uint8Array> {
  if (wrapped.byteLength < 9) {
    throw new Error("Invalid protected payload");
  }
  const salt = wrapped.subarray(0, 8);
  const body = wrapped.subarray(8);
  const out = new Uint8Array(body.byteLength);

  let offset = 0;
  let counter = 0;
  while (offset < body.byteLength) {
    const suffix = textEncoder.encode(`:${tokenStr}:${counter}`);
    const hashInput = new Uint8Array(salt.byteLength + suffix.byteLength);
    hashInput.set(salt, 0);
    hashInput.set(suffix, salt.byteLength);

    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", hashInput));
    const len = Math.min(32, body.byteLength - offset);
    for (let i = 0; i < len; i += 1) {
      out[offset + i] = body[offset + i] ^ digest[i];
    }
    offset += len;
    counter += 1;
  }
  return out;
}

function createEmptyStats(): LoaderStats {
  return {
    aborted: false,
    loaded: 0,
    retry: 0,
    total: 0,
    chunkCount: 0,
    bwEstimate: 0,
    loading: { start: 0, first: 0, end: 0 },
    parsing: { start: 0, end: 0 },
    buffering: { start: 0, first: 0, end: 0 },
  };
}

function createStealthLoaderClass(streamToken: string) {
  return class MentariStealthLoader implements Loader<LoaderContext> {
    context: LoaderContext | null = null;
    stats: LoaderStats = createEmptyStats();
    private controller: AbortController | null = null;

    destroy() {
      this.abort();
      this.context = null;
    }

    abort() {
      if (this.controller) {
        this.stats.aborted = true;
        this.controller.abort();
        this.controller = null;
      }
    }

    load(context: LoaderContext, _config: LoaderConfiguration, callbacks: LoaderCallbacks<LoaderContext>) {
      this.context = context;
      this.stats = createEmptyStats();
      this.stats.loading.start = performance.now();

      const controller = new AbortController();
      this.controller = controller;

      fetch(context.url, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        headers: {
          "X-Mentari-Token": streamToken,
        },
        signal: controller.signal,
      })
        .then(async (res) => {
          this.stats.loading.first = Math.max(performance.now(), this.stats.loading.start);
          if (!res.ok) {
            callbacks.onError({ code: res.status, text: res.statusText || "Stream request rejected" }, context, res, this.stats);
            return;
          }

          const rawBuffer = await res.arrayBuffer();
          this.stats.loading.end = Math.max(performance.now(), this.stats.loading.first);
          this.stats.loaded = rawBuffer.byteLength;
          this.stats.total = rawBuffer.byteLength;
          this.stats.chunkCount = 1;

          let data: string | ArrayBuffer;
          if (context.responseType === "text" || context.type === "manifest" || context.type === "level") {
            const plainBytes = await unwrapPayload(new Uint8Array(rawBuffer), streamToken);
            data = textDecoder.decode(plainBytes);
          } else if (context.type === "key") {
            const plainKey = await unwrapPayload(new Uint8Array(rawBuffer), streamToken);
            data = plainKey.buffer.slice(plainKey.byteOffset, plainKey.byteOffset + plainKey.byteLength) as ArrayBuffer;
          } else {
            data = rawBuffer;
          }

          if (this.stats.aborted) return;
          callbacks.onSuccess({ url: context.url, data, code: res.status }, this.stats, context, res);
        })
        .catch((err: unknown) => {
          if (this.stats.aborted || (err instanceof DOMException && err.name === "AbortError")) {
            callbacks.onAbort?.(this.stats, context, null);
            return;
          }
          callbacks.onError(
            { code: 0, text: err instanceof Error ? err.message : "Network error" },
            context,
            null,
            this.stats,
          );
        });
    }
  };
}

export function HlsVideoPlayer({
  manifestUrl,
  streamToken,
  safariFallbackUrl,
  title,
  watermarkText,
}: HlsVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [wmIndex, setWmIndex] = useState(0);

  useEffect(() => {
    if (!watermarkText) return;
    const timer = window.setInterval(() => {
      setWmIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [watermarkText]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !manifestUrl || !streamToken) return;

    let hls: Hls | null = null;
    let active = true;

    const resetError = () => {
      if (active) setError(null);
    };

    if (Hls.isSupported()) {
      const StealthLoader = createStealthLoaderClass(streamToken);
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 60,
        loader: StealthLoader,
      });
      hls.loadSource(manifestUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, resetError);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal || !active) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
          setError("Video belum siap diputar atau sesi pemutaran kedaluwarsa. Muat ulang halaman untuk mencoba lagi.");
        } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
          hls?.recoverMediaError();
        } else {
          setError("Pemutar video mengalami kendala teknis. Silakan muat ulang halaman.");
        }
      });
    } else if (safariFallbackUrl && video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = safariFallbackUrl;
      video.addEventListener("loadedmetadata", resetError);
    } else {
      queueMicrotask(() => {
        if (active) setError("Browser ini belum mendukung pemutaran video HLS terenkripsi.");
      });
    }

    return () => {
      active = false;
      video.removeEventListener("loadedmetadata", resetError);
      if (hls) {
        hls.destroy();
      } else {
        video.removeAttribute("src");
        video.load();
      }
    };
  }, [manifestUrl, streamToken, safariFallbackUrl]);

  const wmPos = WATERMARK_POSITIONS[wmIndex];

  return (
    <div
      className="hls-player-shell"
      onContextMenu={(event) => event.preventDefault()}
    >
      <video
        ref={videoRef}
        className="hls-video-element"
        title={title}
        controls
        controlsList="nodownload"
        disablePictureInPicture
        playsInline
        preload="metadata"
        onContextMenu={(event) => event.preventDefault()}
      />
      {watermarkText && (
        <div className="hls-watermark" style={wmPos} aria-hidden="true">
          <ShieldCheck size={12} />
          <span>{watermarkText}</span>
        </div>
      )}
      {error && (
        <div className="hls-player-error" role="alert">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
