import { CirclePlay } from "lucide-react";
import { createBunnyPlaybackUrl } from "@/lib/bunny-stream";
import { createMentariPlaybackSession, extractMentariVideoId } from "@/lib/mentari-stream";
import { HlsVideoPlayer } from "@/components/hls-video-player";

type VideoPlayerProps = {
  url: string | null;
  title: string;
  emptyMessage: string;
  uid?: string;
  watermarkText?: string;
};

export function BunnyVideoPlayer({ url, title, emptyMessage, uid = "", watermarkText }: VideoPlayerProps) {
  if (extractMentariVideoId(url)) {
    const session = createMentariPlaybackSession(url, { uid });
    if (!session) {
      return (
        <div className="video-placeholder">
          <CirclePlay />
          <span>{emptyMessage || "Server video Mentari belum dikonfigurasi"}</span>
        </div>
      );
    }
    return (
      <HlsVideoPlayer
        manifestUrl={session.manifestUrl}
        streamToken={session.streamToken}
        safariFallbackUrl={session.safariFallbackUrl}
        title={title}
        watermarkText={watermarkText}
      />
    );
  }

  const playbackUrl = createBunnyPlaybackUrl(url);
  if (!playbackUrl) {
    return (
      <div className="video-placeholder">
        <CirclePlay />
        <span>{emptyMessage}</span>
      </div>
    );
  }

  return (
    <iframe
      src={playbackUrl}
      title={title}
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  );
}
