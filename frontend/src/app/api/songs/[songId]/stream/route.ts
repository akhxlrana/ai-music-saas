import { NextResponse } from "next/server";
import { getPresignedUrl } from "~/actions/generation";
import { db } from "~/server/db";

function getContentTypeFromKey(key: string) {
  const lowerKey = key.toLowerCase();

  if (lowerKey.endsWith(".mp3")) return "audio/mpeg";
  if (lowerKey.endsWith(".wav")) return "audio/wav";
  if (lowerKey.endsWith(".ogg")) return "audio/ogg";

  return "application/octet-stream";
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ songId: string }> },
) {
  const { songId } = await params;

  const song = await db.song.findUnique({
    where: { id: songId },
    select: { id: true, userId: true, published: true, s3Key: true },
  });

  if (!song?.s3Key) {
    return new NextResponse("Song not found", { status: 404 });
  }

  const presignedUrl = await getPresignedUrl(song.s3Key);

  await db.song.update({
    where: { id: songId },
    data: {
      listenCount: {
        increment: 1,
      },
    },
  });

  return NextResponse.redirect(presignedUrl, { status: 302 });
}
