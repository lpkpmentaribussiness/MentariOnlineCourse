"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { AlertCircle, ShieldCheck } from "lucide-react";

type HlsVideoPlayerProps = {
  src: string;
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

export function HlsVideoPlayer({ src, title, watermarkText }: HlsVideoPlayerProps) {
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
    if (!video || !src) return;

    let hls: Hls | null = null;
    let active = true;

    const resetError = () => {
      if (active) setError(null);
    };

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 60,
      });
      hls.loadSource(src);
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
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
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
  }, [src]);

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
