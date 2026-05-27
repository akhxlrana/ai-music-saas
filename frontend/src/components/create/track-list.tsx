"use client";

import {
  Download,
  Loader2,
  MoreHorizontal,
  Music2,
  Pause,
  Pencil,
  Play,
  RefreshCcw,
  Search,
  XCircle,
} from "lucide-react";
import { Input } from "../ui/input";
import { useState } from "react";
import { Button } from "../ui/button";
import { getPlayUrl } from "~/actions/generation";
import { Badge } from "../ui/badge";
import { renameSong, setPublishedStatus } from "~/actions/song";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { RenameDialog } from "./rename-dialog";
import { useRouter } from "next/navigation";
import { usePlayerStore } from "~/stores/use-player-store";

export interface Track {
  id: string;
  title: string | null;
  createdAt: Date;
  instrumental: boolean;
  prompt: string | null;
  lyrics: string | null;
  describedLyrics: string | null;
  fullDescribedSong: string | null;
  thumbnailUrl: string | null;
  playUrl: string | null;
  status: string | null;
  createdByUserName: string | null;
  published: boolean;
}

/* ── Wave bars (processing state) ── */
function ProcessingBars() {
  const bars = [
    { dur: "0.7s", delay: "0s" },
    { dur: "1.0s", delay: "0.15s" },
    { dur: "0.8s", delay: "0.05s" },
    { dur: "1.1s", delay: "0.25s" },
    { dur: "0.9s", delay: "0.1s" },
  ];
  return (
    <div className="flex items-end gap-[2px] h-5" aria-label="Processing">
      {bars.map((b, i) => (
        <span
          key={i}
          className="wave-bar h-2.5"
          style={{
            "--wave-dur": b.dur,
            "--wave-delay": b.delay,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}

/* ── Compact vinyl thumbnail ── */
function VinylThumb() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-card">
      <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-border/40 bg-background">
        <div className="absolute h-5 w-5 rounded-full border border-border/30" />
        <div className="h-2 w-2 rounded-full bg-primary" style={{ boxShadow: "0 0 4px 1px var(--ring)" }} />
      </div>
    </div>
  );
}

export function TrackList({ tracks }: { tracks: Track[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingTrackId, setLoadingTrackId] = useState<string | null>(null);
  const [trackToRename, setTrackToRename] = useState<Track | null>(null);
  const router = useRouter();
  const setTrack = usePlayerStore((state) => state.setTrack);
  const currentTrackId = usePlayerStore((state) => state.track?.id);
  const storeIsPlaying = usePlayerStore((state) => state.isPlaying);
  const setIsPlaying = usePlayerStore((state) => state.setIsPlaying);

  const handleTrackSelect = async (track: Track) => {
    if (loadingTrackId) return;
    // If this track is already loaded, toggle pause/play
    if (currentTrackId === track.id) {
      setIsPlaying(!storeIsPlaying);
      return;
    }
    setLoadingTrackId(track.id);
    const playUrl = await getPlayUrl(track.id);
    setLoadingTrackId(null);
    setTrack({
      id: track.id,
      title: track.title,
      url: playUrl,
      artwork: track.thumbnailUrl,
      prompt: track.prompt,
      createdByUserName: track.createdByUserName,
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const filteredTracks = tracks.filter(
    (track) =>
      track.title?.toLowerCase().includes(searchQuery.toLowerCase()) ??
      track.prompt?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex flex-1 flex-col overflow-y-scroll">
      <div className="flex-1 p-5">
        {/* ── Toolbar ── */}
        <div className="mb-5 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="text-muted-foreground absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
            <Input
              id="track-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your tracks…"
              className="pl-9 bg-card border-border/50 text-sm placeholder:tracking-wide focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20 transition-all"
            />
          </div>
          <Button
            disabled={isRefreshing}
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            className="flex-shrink-0 border-border/60 text-muted-foreground hover:border-primary hover:text-primary transition-all duration-200 ripple-click"
          >
            {isRefreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCcw className="h-3.5 w-3.5 transition-transform hover:rotate-180 duration-500" />
            )}
            <span className="ml-1.5 hidden sm:block text-xs tracking-wide">Refresh</span>
          </Button>
        </div>

        {/* ── Track count ── */}
        {filteredTracks.length > 0 && (
          <p className="mb-4 text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">
            {filteredTracks.length} {filteredTracks.length === 1 ? "Track" : "Tracks"}
          </p>
        )}

        {/* ── Track list ── */}
        <div className="space-y-1">
          {filteredTracks.length > 0 ? (
            filteredTracks.map((track, i) => {
              const isActive = currentTrackId === track.id;
              switch (track.status) {
                case "failed":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 opacity-60"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-destructive/10">
                        <XCircle className="text-destructive h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-destructive truncate text-xs font-semibold tracking-wide">Generation failed</p>
                        <p className="text-muted-foreground truncate text-[10px] mt-0.5 tracking-wide">Try creating again</p>
                      </div>
                    </div>
                  );

                case "no credits":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 opacity-60"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-destructive/10">
                        <XCircle className="text-destructive h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-destructive truncate text-xs font-semibold tracking-wide">No credits</p>
                        <p className="text-muted-foreground truncate text-[10px] mt-0.5 tracking-wide">Purchase more to generate</p>
                      </div>
                    </div>
                  );

                case "queued":
                case "processing":
                  return (
                    <div
                      key={track.id}
                      className="flex cursor-not-allowed items-center gap-3 rounded-lg border border-border/30 bg-accent/20 px-3 py-2.5"
                    >
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-card border border-border/30">
                        <ProcessingBars />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-foreground truncate text-xs font-semibold tracking-wide">Composing…</p>
                        <p className="text-muted-foreground truncate text-[10px] mt-0.5 tracking-wide">Refresh to update status</p>
                      </div>
                      {/* Pulsing indicator */}
                      <div className="h-1.5 w-1.5 rounded-full bg-primary live-dot flex-shrink-0" />
                    </div>
                  );

                default:
                  return (
                    <div
                      key={track.id}
                      className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-300 ripple-click
                        ${isActive
                          ? "bg-accent/60 border border-primary/30"
                          : "border border-transparent hover:bg-accent/30 hover:border-border/50"
                        }`}
                      style={{
                        animationDelay: `${i * 40}ms`,
                        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                      onClick={() => handleTrackSelect(track)}
                    >
                      {/* Active left border accent */}
                      {isActive && (
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-full bg-primary" />
                      )}

                      {/* Thumbnail */}
                      <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md border border-border/30">
                        {track.thumbnailUrl ? (
                          <img
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                            src={track.thumbnailUrl}
                            alt=""
                          />
                        ) : (
                          <VinylThumb />
                        )}
                        {/* Play overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-background/60 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                          {loadingTrackId === track.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                          ) : isActive && storeIsPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-primary text-primary" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-primary text-primary translate-x-px" />
                          )}
                        </div>
                      </div>

                      {/* Track info */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className={`truncate text-xs font-semibold tracking-wide transition-colors duration-200 ${isActive ? "text-primary" : "text-foreground group-hover:text-primary"}`}>
                            {track.title}
                          </p>
                          {track.instrumental && (
                            <Badge variant="outline" className="h-4 px-1.5 text-[9px] font-bold flex-shrink-0 border-primary/30 text-primary/70 tracking-wide">
                              Inst
                            </Badge>
                          )}
                        </div>
                        <p className="text-muted-foreground truncate text-[10px] mt-0.5 tracking-wide">
                          {track.prompt}
                        </p>
                      </div>

                      {/* Track actions — appear on hover */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
                        <Button
                          onClick={async (e) => {
                            e.stopPropagation();
                            await setPublishedStatus(track.id, !track.published);
                          }}
                          variant="ghost"
                          size="sm"
                          className={`h-6 cursor-pointer text-[10px] tracking-wide font-semibold border border-border/50 hover:border-primary/50 px-2 transition-all duration-200 ${
                            track.published
                              ? "text-destructive hover:text-destructive"
                              : "text-muted-foreground hover:text-primary"
                          }`}
                        >
                          {track.published ? "Unpublish" : "Publish"}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-foreground">
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36">
                            <DropdownMenuItem
                              onClick={async (e) => {
                                e.stopPropagation();
                                const playUrl = await getPlayUrl(track.id);
                                window.open(playUrl, "_blank");
                              }}
                            >
                              <Download className="mr-2 h-3.5 w-3.5" /> Download
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.stopPropagation();
                                setTrackToRename(track);
                              }}
                            >
                              <Pencil className="mr-2 h-3.5 w-3.5" /> Rename
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  );
              }
            })
          ) : (
            /* ── Luxury empty state ── */
            <div className="flex flex-col items-center justify-center pt-24 text-center cinematic-fade">
              {/* Animated vinyl */}
              <div className="relative mb-8">
                <div
                  className="h-20 w-20 rounded-full border border-border/40 bg-card shadow-xl"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-7 w-7 rounded-full border border-border/30 bg-background/80" />
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-2 w-2 rounded-full bg-primary" style={{ boxShadow: "0 0 8px 2px var(--ring)" }} />
                </div>
                {/* Orbit rings */}
                <div className="absolute inset-0 rounded-full border border-border/20 scale-[1.3] animate-[spin_12s_linear_infinite]" />
                <div className="absolute inset-0 rounded-full border border-primary/10 scale-[1.6] animate-[spin_18s_linear_infinite_reverse]" />
              </div>
              <Music2 className="mb-3 h-5 w-5 text-muted-foreground" />
              <div className="reveal-wrap">
                <h2 className="reveal-inner font-serif italic text-xl font-light text-foreground">
                  {searchQuery ? "No results found" : "Nothing here yet"}
                </h2>
              </div>
              <p className="text-muted-foreground mt-3 max-w-xs text-sm leading-relaxed tracking-wide cinematic-fade delay-1">
                {searchQuery
                  ? "Try a different search term."
                  : "Create your first track using the panel on the left."}
              </p>
            </div>
          )}
        </div>
      </div>

      {trackToRename && (
        <RenameDialog
          track={trackToRename}
          onClose={() => setTrackToRename(null)}
          onRename={(trackId, newTitle) => renameSong(trackId, newTitle)}
        />
      )}
    </div>
  );
}
