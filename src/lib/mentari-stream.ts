import { createHmac } from "node:crypto";
import { normalizeBunnyEmbedUrl } from "@/lib/bunny-stream";

const DEFAULT_STREAM_BASE = "https://stream.lpkpmentari.id";
const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const PLAY_PATH_RE = /^\/play\/([a-zA-Z0-9_-]{8,64})\/index\.m3u8\/?$/;
const STEALTH_PATH_RE = /^\/s\/([a-zA-Z0-9_-]{8,64})\/m\/?$/;

export type MentariPlaybackSession = {
  videoId: string;
  manifestUrl: string;
  streamToken: string;
  safariFallbackUrl: string;
};

export function getMentariStreamBaseUrl() {
  return (process.env.MENTARI_STREAM_URL?.trim() || DEFAULT_STREAM_BASE).replace(/\/+$/, "");
}

export function extractMentariVideoId(input: string | null | undefined): string | null {
  if (!input?.trim()) return null;
  const trimmed = input.trim();

  if (VIDEO_ID_RE.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const configuredHost = new URL(getMentariStreamBaseUrl()).hostname;
    const allowedHosts = new Set([configuredHost, "stream.lpkpmentari.id"]);
    if (!allowedHosts.has(url.hostname)) return null;
    const match = url.pathname.match(PLAY_PATH_RE) ?? url.pathname.match(STEALTH_PATH_RE);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

export function normalizeMentariStreamUrl(input: string | null | undefined): string | null {
  const videoId = extractMentariVideoId(input);
  if (!videoId) return null;
  return `${getMentariStreamBaseUrl()}/play/${videoId}/index.m3u8`;
}

export function normalizeCourseVideoUrl(input: string | null | undefined): string | null {
  if (!input?.trim()) return null;
  return normalizeMentariStreamUrl(input) ?? normalizeBunnyEmbedUrl(input);
}

export function createMentariPlaybackSession(
  input: string | null | undefined,
  options: { uid?: string; ttlSeconds?: number } = {},
): MentariPlaybackSession | null {
  const videoId = extractMentariVideoId(input);
  if (!videoId) return null;

  const signingSecret = process.env.MENTARI_STREAM_SIGNING_SECRET?.trim();
  if (!signingSecret) return null;

  const ttlSeconds = options.ttlSeconds ?? 7200;
  const uid = options.uid ?? "";
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = createHmac("sha256", signingSecret)
    .update(`play:${videoId}:${exp}:${uid}`)
    .digest("base64url");

  const uidB64 = Buffer.from(uid, "utf8").toString("base64url");
  const streamToken = `${exp}.${uidB64}.${sig}`;
  const base = getMentariStreamBaseUrl();

  return {
    videoId,
    manifestUrl: `${base}/s/${videoId}/m`,
    streamToken,
    safariFallbackUrl: `${base}/play/${videoId}/index.m3u8?exp=${exp}&uid=${encodeURIComponent(uid)}&sig=${encodeURIComponent(sig)}`,
  };
}

export function createMentariPlaybackUrl(
  input: string | null | undefined,
  options: { uid?: string; ttlSeconds?: number } = {},
): string | null {
  return createMentariPlaybackSession(input, options)?.safariFallbackUrl ?? null;
}
