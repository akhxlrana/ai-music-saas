import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "~/lib/auth";
import { db } from "~/server/db";
import { HomeClient } from "~/components/home/home-client";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/auth/sign-in");

  const totalTracks = await db.song.count();
  const totalGenres = await db.category.count();

  return <HomeClient stats={{ totalTracks, totalGenres }} />;
}
