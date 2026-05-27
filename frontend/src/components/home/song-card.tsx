"use client";

import type { Category, Like, Song } from "@prisma/client";
import { Heart, Loader2, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { getPlayUrl } from "~/actions/generation";
import { toggleLikeSong } from "~/actions/song";
import { usePlayerStore } from "~/stores/use-player-store";

type SongWithRelation = Song & {
  user: { name: string | null };
  _count: { likes: number };
  categories: Category[];
  thumbnailUrl?: string | null;
  likes?: Like[];
};

/* ── Vinyl disc fallback thumbnail ── */
function VinylPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-card">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background">
        <div className="absolute h-10 w-10 rounded-full border border-border/60" />
        <div className="h-4 w-4 rounded-full border border-border/40 bg-card" />
        <div className="absolute h-2 w-2 rounded-full bg-primary" style={{ boxShadow: "0 0 6px 2px var(--ring)" }} />
      </div>
    </div>
  );
}

export function SongCard({ song }: { song: SongWithRelation }) {
  const [isLoading, setIsLoading] = useState(false);
  const setTrack = usePlayerStore((state) => state.setTrack);
  const currentTrackId = usePlayerStore((state) => state.track?.id);
  const storeIsPlaying = usePlayerStore((state) => state.isPlaying);
  const setIsPlaying = usePlayerStore((state) => state.setIsPlaying);
  const isCurrentlyPlaying = currentTrackId === song.id && storeIsPlaying;
  const [isLiked, setIsLiked] = useState(song.likes ? song.likes.length > 0 : false);
  const [likesCount, setLikesCount] = useState(song._count.likes);
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePlay = async () => {
    // If this card is the active track, toggle pause/play
    if (currentTrackId === song.id) {
      setIsPlaying(!storeIsPlaying);
      return;
    }
    setIsLoading(true);
    const playUrl = await getPlayUrl(song.id);
    setTrack({
      id: song.id,
      title: song.title,
      url: playUrl,
      artwork: song.thumbnailUrl,
      prompt: song.prompt,
      createdByUserName: song.user.name,
    });
    setIsLoading(false);
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    await toggleLikeSong(song.id);
  };

  /* Subtle 3-D tilt */
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -6;
    const rotY = ((x - cx) / cx) * 6;
    el.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.03)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div className="group" onClick={handlePlay}>
      {/* ── Album art ── */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative aspect-square w-full overflow-hidden rounded-lg border border-border/30 bg-card shimmer-card ripple-click"
        style={{
          transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.35s ease",
          boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
        }}
      >
        {song.thumbnailUrl ? (
          <img
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-108"
            style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
            src={song.thumbnailUrl}
            alt={song.title ?? "Song artwork"}
          />
        ) : (
          <VinylPlaceholder />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 play-overlay opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-400 group-hover:opacity-100">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-lg transition-all duration-300 active:scale-90 ${
              isLoading ? "scale-90 opacity-80" : "scale-100 group-hover:scale-110"
            }`}
            style={{ boxShadow: "0 4px 20px rgba(212, 104, 79, 0.45)" }}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-primary-foreground" />
            ) : isCurrentlyPlaying ? (
              <Pause className="h-4 w-4 fill-primary-foreground text-primary-foreground" />
            ) : (
              <Play className="h-4 w-4 fill-primary-foreground text-primary-foreground translate-x-0.5" />
            )}
          </div>
        </div>

        {/* Thin progress line at bottom on hover */}
        <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-primary transition-all duration-600 group-hover:w-full rounded-b-lg" />

        {/* Category badge */}
        {song.categories[0] && (
          <div className="absolute top-2 left-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="category-badge">
              {song.categories[0].name}
            </span>
          </div>
        )}
      </div>

      {/* ── Metadata ── */}
      <div className="mt-2 px-0.5">
        <h3 className="truncate text-xs font-semibold text-foreground leading-snug tracking-wide group-hover:text-primary transition-colors duration-300">
          {song.title}
        </h3>
        <p className="truncate text-[10px] text-muted-foreground mt-0.5 tracking-wide">{song.user.name}</p>

        <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
          <span className="tabular-nums tracking-wide">{song.listenCount ?? 0} plays</span>
          <button
            id={`like-btn-${song.id}`}
            onClick={handleLike}
            className="group/like flex items-center gap-1 transition-all duration-200 hover:text-primary"
          >
            <Heart
              className={`h-3 w-3 transition-all duration-200 group-hover/like:scale-125 ${
                isLiked
                  ? "fill-red-400 text-red-400"
                  : ""
              }`}
            />
            <span className="tabular-nums">{likesCount}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
