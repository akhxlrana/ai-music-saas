import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPresignedUrl } from "~/actions/generation";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { DiscoverClient } from "~/components/home/discover-client";

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/auth/sign-in");
  }

  const songs = await db.song.findMany({
    where: { published: true },
    include: {
      user: { select: { name: true } },
      _count: { select: { likes: true } },
      categories: true,
      likes: session.user.id
        ? { where: { userId: session.user.id } }
        : false,
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const songsWithUrls = await Promise.all(
    songs.map(async (song) => {
      const thumbnailUrl = song.thumbnailS3Key
        ? await getPresignedUrl(song.thumbnailS3Key)
        : null;
      return { ...song, thumbnailUrl };
    }),
  );

  // Extract unique categories from songs
  const allCategories = Array.from(
    new Set(
      songsWithUrls.flatMap((song) => song.categories.map((c) => c.name))
    )
  );

  return (
    <DiscoverClient
      songs={songsWithUrls}
      categories={allCategories}
      userId={session.user.id}
    />
  );
}
