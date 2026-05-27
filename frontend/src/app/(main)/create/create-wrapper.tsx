"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { Suspense } from "react";

const SongPanel = dynamic(
  () => import("~/components/create/song-panel").then((mod) => mod.SongPanel),
  { ssr: false },
);

const TrackListFetcher = dynamic(
  () => import("~/components/create/track-list-fetcher").then((mod) => mod.default),
  { ssr: false },
);

export function CreatePageClient() {
  return (
    <div className="flex h-full flex-col lg:flex-row">
      <SongPanel />
      <Suspense
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        }
      >
        <TrackListFetcher />
      </Suspense>
    </div>
  );
}

