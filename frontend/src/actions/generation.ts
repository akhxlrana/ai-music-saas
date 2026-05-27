"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { inngest } from "~/inngest/client";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "~/env";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface GenerateRequest {
  prompt?: string;
  lyrics?: string;
  fullDescribedSong?: string;
  describedLyrics?: string;
  instrumental?: boolean;
}

export async function generateSong(generateRequest: GenerateRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/auth/sign-in");

  await queueSong(generateRequest, 7.5, session.user.id);
  await queueSong(generateRequest, 15, session.user.id);

  revalidatePath("/create");
}

export async function queueSong(
  generateRequest: GenerateRequest,
  guidanceScale: number,
  userId: string,
) {
  let title = "Untitled";
  if (generateRequest.describedLyrics) title = generateRequest.describedLyrics;
  if (generateRequest.fullDescribedSong)
    title = generateRequest.fullDescribedSong;

  title = title.charAt(0).toUpperCase() + title.slice(1);

  const song = await db.song.create({
    data: {
      userId: userId,
      title: title,
      prompt: generateRequest.prompt,
      lyrics: generateRequest.lyrics,
      describedLyrics: generateRequest.describedLyrics,
      fullDescribedSong: generateRequest.fullDescribedSong,
      instrumental: generateRequest.instrumental,
      guidanceScale: guidanceScale,
      audioDuration: 180,
    },
  });

  await inngest.send({
    name: "generate-song-event",
    data: { songId: song.id, userId: song.userId },
  });
}

export async function getPlayUrl(songId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/auth/sign-in");

  const song = await db.song.findUniqueOrThrow({
    where: {
      id: songId,
      OR: [{ userId: session.user.id }, { published: true }],
      s3Key: {
        not: null,
      },
    },
    select: {
      s3Key: true,
    },
  });

  if (!song.s3Key) {
    throw new Error("Audio source is not available for this song.");
  }

  return `/api/songs/${songId}/stream`;
}

export async function getPresignedUrl(key: string) {
  if (!key) return key;

  // Some generators return a full HTTPS URL instead of an object key.
  // In that case, use it directly.
  if (key.startsWith("http://") || key.startsWith("https://")) {
    return key;
  }

  // Support s3://bucket-name/path/to/object.ext style values.
  let normalizedKey = key;
  if (normalizedKey.startsWith("s3://")) {
    const withoutScheme = normalizedKey.replace("s3://", "");
    const firstSlashIndex = withoutScheme.indexOf("/");

    if (firstSlashIndex !== -1) {
      normalizedKey = withoutScheme.slice(firstSlashIndex + 1);
    }
  }

  // Trim accidental leading slash to avoid signing wrong key.
  normalizedKey = normalizedKey.replace(/^\/+/, "");

  const lowerKey = normalizedKey.toLowerCase();
  const responseContentType = lowerKey.endsWith(".mp3")
    ? "audio/mpeg"
    : lowerKey.endsWith(".wav")
      ? "audio/wav"
      : lowerKey.endsWith(".ogg")
        ? "audio/ogg"
        : lowerKey.endsWith(".png")
          ? "image/png"
          : lowerKey.endsWith(".jpg") || lowerKey.endsWith(".jpeg")
            ? "image/jpeg"
            : undefined;

  const s3Client = new S3Client({
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    },
  });

  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: normalizedKey,
    ResponseContentType: responseContentType,
  });

  return await getSignedUrl(s3Client, command, {
    expiresIn: 3600,
  });
}
