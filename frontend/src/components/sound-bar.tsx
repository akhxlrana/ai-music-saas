"use client";

import {
  Download,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { usePlayerStore } from "~/stores/use-player-store";
import { Button } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import { Slider } from "./ui/slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

/* ─── Wave bars (playing indicator) ──────────────────── */
function WaveBars({ playing }: { playing: boolean }) {
  if (!playing) {
    return <Music2 className="h-4 w-4 text-primary" />;
  }
  const bars = [
    { dur: "0.7s", delay: "0s" },
    { dur: "1.0s", delay: "0.15s" },
    { dur: "0.8s", delay: "0.05s" },
    { dur: "1.1s", delay: "0.25s" },
    { dur: "0.9s", delay: "0.1s" },
  ];
  return (
    <div className="flex items-end gap-[2px] h-5" aria-label="Playing">
      {bars.map((b, i) => (
        <span
          key={i}
          className="wave-bar h-3"
          style={
            {
              "--wave-dur": b.dur,
              "--wave-delay": b.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/* ─── Vinyl disc ─────────────────────────── */
function VinylDisc({
  spinning,
  artwork,
}: {
  spinning: boolean;
  artwork?: string | null;
}) {
  return (
    <div className="relative h-11 w-11 flex-shrink-0">
      {/* Outer ring */}
      <div
        className="absolute inset-0 rounded-full border border-primary/30 bg-card shadow-sm"
        style={{
          boxShadow: spinning ? "0 0 14px 3px var(--ring)" : "none",
          transition: "box-shadow 0.6s ease",
        }}
      >
        <div className="h-full w-full rounded-full overflow-hidden">
          <div
            className={`h-full w-full overflow-hidden rounded-full ${
              spinning ? "vinyl-spin" : "vinyl-spin-paused"
            }`}
          >
            {artwork ? (
              <img
                src={artwork}
                className="h-full w-full object-cover"
                alt="Now playing artwork"
              />
            ) : (
              <div className="h-full w-full bg-card flex items-center justify-center">
                <div className="h-3 w-3 rounded-full border border-border bg-background" />
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Centre spindle */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="h-2 w-2 rounded-full bg-primary"
          style={spinning ? { boxShadow: "0 0 6px 2px var(--ring)" } : {}}
        />
      </div>
    </div>
  );
}

export default function SoundBar() {
  const { track, isPlaying, setIsPlaying } = usePlayerStore();
  const [volume, setVolume] = useState([80]);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => {
      if (!isNaN(audio.duration)) setDuration(audio.duration);
    };
    const handleTrackEnd = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleTrackEnd);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleTrackEnd);
    };
  }, [track]);

  useEffect(() => {
    if (audioRef.current && track?.url) {
      setCurrentTime(0);
      setDuration(0);
      audioRef.current.src = track.url;
      audioRef.current.load();
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
    }
  }, [track]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume[0]! / 100;
    }
  }, [volume, muted]);

  const togglePlay = async () => {
    if (!track?.url || !audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      await audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // React to isPlaying changes driven externally (e.g. card thumbnail clicks)
  const isPlayingRef = useRef(isPlaying);
  useEffect(() => {
    if (!audioRef.current || !track?.url) return;
    if (isPlaying === isPlayingRef.current) return;
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying]);

  const handleSeek = (value: number[]) => {
    if (audioRef.current && value[0] !== undefined) {
      audioRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const formatTime = (time: number) => {
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  if (!track) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="px-3 pb-3">
      <div
        className="fade-up rounded-xl overflow-hidden glass-panel"
      >
        {/* ── Thin progress line at top ── */}
        <div className="h-[2px] w-full bg-border/40 overflow-hidden">
          <div
            className="h-full luxury-progress-fill rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-3 px-4 py-3">
          {/* Left: vinyl + track info */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <VinylDisc spinning={isPlaying} artwork={track.artwork} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">
                {track.title}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {track.createdByUserName}
              </p>
            </div>
            {/* Wave bars indicator */}
            <div className="hidden sm:flex">
              <WaveBars playing={isPlaying} />
            </div>
          </div>

          {/* Center: seek + play */}
          <div className="flex flex-shrink-0 items-center gap-1">
            <span className="hidden text-[10px] text-muted-foreground sm:block w-9 text-right tabular-nums">
              {formatTime(currentTime)}
            </span>

            <Slider
              className="hidden w-32 sm:flex md:w-48"
              value={[currentTime]}
              max={duration || 100}
              step={0.5}
              onValueChange={handleSeek}
            />

            <span className="hidden text-[10px] text-muted-foreground sm:block w-9 tabular-nums">
              {formatTime(duration)}
            </span>

            {/* Play/Pause button */}
            <button
              id="soundbar-play-pause"
              onClick={togglePlay}
              className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-[0_0_20px_4px_var(--ring)] active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current translate-x-0.5" />
              )}
            </button>
          </div>

          {/* Right: volume + more */}
          <div className="flex flex-shrink-0 items-center gap-1">
            <button
              onClick={() => setMuted((m) => !m)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-primary transition-colors"
              aria-label={muted ? "Unmute" : "Mute"}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
            <Slider
              value={volume}
              onValueChange={setVolume}
              step={1}
              max={100}
              min={0}
              className="hidden w-16 sm:flex"
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-primary"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={() => {
                    if (!track?.url) return;
                    window.open(track.url, "_blank");
                  }}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile seek row */}
        <div className="flex sm:hidden items-center gap-2 px-4 pb-3">
          <span className="text-[10px] text-muted-foreground w-8 tabular-nums">
            {formatTime(currentTime)}
          </span>
          <Slider
            className="flex-1"
            value={[currentTime]}
            max={duration || 100}
            step={0.5}
            onValueChange={handleSeek}
          />
          <span className="text-[10px] text-muted-foreground w-8 text-right tabular-nums">
            {formatTime(duration)}
          </span>
        </div>

        {track?.url && (
          <audio ref={audioRef} src={track.url} preload="metadata" />
        )}
      </div>
    </div>
  );
}
