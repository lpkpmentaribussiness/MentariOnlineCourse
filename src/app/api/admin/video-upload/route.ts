import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth";
import { getMentariStreamBaseUrl } from "@/lib/mentari-stream";

export const runtime = "nodejs";

const requestSchema = z.object({
  title: z.string().trim().min(1).max(200),
  filename: z.string().trim().max(200).optional(),
});

const initResponseSchema = z.object({
  videoId: z.string().min(8).max(64),
  uploadToken: z.string().min(10),
  chunkUrl: z.string().url(),
  completeUrl: z.string().url(),
  statusUrl: z.string().url(),
  maxChunkBytes: z.number().int().positive().optional(),
});

export async function POST(request: Request) {
  const profile = await getCurrentProfile();
  if (!profile) {
    return NextResponse.json({ error: "Sesi login tidak ditemukan" }, { status: 401 });
  }
  if (!profile.is_active || !["admin", "instructor"].includes(profile.role)) {
    return NextResponse.json({ error: "Anda tidak memiliki akses upload video" }, { status: 403 });
  }

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Judul video tidak valid" }, { status: 400 });
  }

  const apiKey = process.env.MENTARI_STREAM_API_KEY?.trim();
  const baseUrl = getMentariStreamBaseUrl();
  if (!apiKey) {
    return NextResponse.json({ error: "Server video Mentari belum dikonfigurasi" }, { status: 503 });
  }

  const initRes = await fetch(`${baseUrl}/api/videos/init`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: parsed.data.title,
      filename: parsed.data.filename,
    }),
    cache: "no-store",
  });

  if (!initRes.ok) {
    console.error("Mentari Stream init failed", initRes.status, await initRes.text().catch(() => ""));
    return NextResponse.json({ error: "Server video gagal menyiapkan sesi upload" }, { status: 502 });
  }

  const data = initResponseSchema.safeParse(await initRes.json().catch(() => null));
  if (!data.success) {
    console.error("Mentari Stream returned invalid init payload");
    return NextResponse.json({ error: "Respons server video tidak valid" }, { status: 502 });
  }

  return NextResponse.json(
    {
      ...data.data,
      canonicalUrl: `${baseUrl}/play/${data.data.videoId}/index.m3u8`,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
