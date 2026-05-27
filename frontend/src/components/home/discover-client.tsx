"use client";

import { useState, useRef } from "react";
import type { Category, Like, Song } from "@prisma/client";
import { Flame, Star, TrendingUp, Clock, Mic2, Search, Play, Pause, Heart, Loader2, Headphones, Music2, Sparkles, Zap } from "lucide-react";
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

const TICKER_ITEMS = ["AI Music","Rock","Jazz","Hip-Hop","Lo-Fi","EDM","Classical","Blues","Ambient","Metal","Funk","Electronic","Indie","Soul"];
const PALETTE = ["#1a3040","#2a1a30","#1a2a1a","#302a1a","#1a1a40","#2a3010","#0a2a3a","#3a1a1a"];
const FEATURED_TAGS = [
  { icon: Flame, label: "Trending" },
  { icon: Star, label: "Latest" },
  { icon: TrendingUp, label: "Most Played" },
  { icon: Clock, label: "Classic" },
];

function MarqueeTicker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="overflow-hidden border-y border-border/20 py-2.5 fade-edges">
      <div className="marquee-track gap-10 flex items-center">
        {doubled.map((item, i) => (
          <span key={i} className="whitespace-nowrap text-[10px] font-semibold tracking-[0.22em] text-muted-foreground uppercase flex items-center gap-3">
            {item}<span className="h-1 w-1 rounded-full bg-primary/40 flex-shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}

function VinylPlaceholder({ color }: { color?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center" style={{ background: color ?? "var(--card)" }}>
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-border/40 bg-background/20">
        <div className="absolute h-10 w-10 rounded-full border border-border/30" />
        <div className="h-4 w-4 rounded-full border border-border/30 bg-card/60" />
        <div className="absolute h-2 w-2 rounded-full bg-primary" style={{ boxShadow: "0 0 6px 2px var(--ring)" }} />
      </div>
    </div>
  );
}

function DiscoverSongCard({ song, index, userId }: { song: SongWithRelation; index: number; userId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isLiked, setIsLiked] = useState(song.likes ? song.likes.length > 0 : false);
  const [likesCount, setLikesCount] = useState(song._count.likes);
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const bgColor = PALETTE[index % PALETTE.length]!;
  const setTrack = usePlayerStore(s => s.setTrack);
  const currentTrackId = usePlayerStore(s => s.track?.id);
  const storeIsPlaying = usePlayerStore(s => s.isPlaying);
  const setIsPlaying = usePlayerStore(s => s.setIsPlaying);
  const isPlaying = currentTrackId === song.id && storeIsPlaying;

  const handlePlay = async () => {
    // If this card is the active track, toggle pause/play
    if (currentTrackId === song.id) {
      setIsPlaying(!storeIsPlaying);
      return;
    }
    setIsLoading(true);
    const url = await getPlayUrl(song.id);
    setTrack({ id: song.id, title: song.title, url, artwork: song.thumbnailUrl, prompt: song.prompt, createdByUserName: song.user.name });
    setIsLoading(false);
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(v => !v);
    setLikesCount(c => isLiked ? c - 1 : c + 1);
    await toggleLikeSong(song.id);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 8;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -8;
    el.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) scale(1.02)`;
  };
  const onMouseLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
    setHovered(false);
  };

  return (
    <div style={{ animation: `cine-fade 0.6s cubic-bezier(0.22,1,0.36,1) ${index * 55}ms both` }}>
      <div ref={cardRef}
        className="group relative overflow-hidden rounded-xl border border-border/30 bg-card shimmer-card"
        style={{
          transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1), box-shadow 0.35s ease",
          boxShadow: isPlaying
            ? "0 0 0 1.5px var(--primary), 0 20px 60px rgba(0,0,0,0.35), 0 4px 24px rgba(212,104,79,0.25)"
            : hovered ? "0 20px 60px rgba(0,0,0,0.3), 0 4px 20px rgba(212,104,79,0.15)" : "0 2px 16px rgba(0,0,0,0.15)",
        }}
        onMouseMove={onMouseMove} onMouseEnter={() => setHovered(true)} onMouseLeave={onMouseLeave} onClick={handlePlay}>

        <div className="relative aspect-square w-full overflow-hidden">
          {song.thumbnailUrl
            ? <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                style={{ transitionTimingFunction: "cubic-bezier(0.22,1,0.36,1)" }}
                src={song.thumbnailUrl} alt={song.title ?? "artwork"} />
            : <VinylPlaceholder color={bgColor} />}
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to top, rgba(11,19,21,0.9) 0%, rgba(11,19,21,0.15) 55%, transparent 100%)",
            opacity: hovered ? 1 : 0.6, transition: "opacity 0.4s ease",
          }} />
          {song.categories[0] && (
            <div className="absolute top-2.5 left-2.5"><span className="category-badge">{song.categories[0].name}</span></div>
          )}
          <div className="absolute inset-0 flex items-center justify-center"
            style={{ opacity: hovered || isPlaying ? 1 : 0, transition: "opacity 0.35s ease" }}>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary shadow-2xl transition-all duration-300 group-hover:scale-110"
              style={{ boxShadow: "0 4px 24px rgba(212,104,79,0.5)" }}>
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin text-primary-foreground" />
                : isPlaying ? <Pause className="h-5 w-5 fill-primary-foreground text-primary-foreground" />
                : <Play className="h-5 w-5 fill-primary-foreground text-primary-foreground translate-x-0.5" />}
            </div>
          </div>
          {isPlaying && (
            <div className="absolute bottom-10 left-3 flex items-end gap-[2px]">
              <div className="w-[2px] rounded-full bg-primary eq-bar-1" />
              <div className="w-[2px] rounded-full bg-primary eq-bar-2" />
              <div className="w-[2px] rounded-full bg-primary eq-bar-3" />
              <div className="w-[2px] rounded-full bg-primary eq-bar-4" />
            </div>
          )}
          <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-primary transition-all duration-700 group-hover:w-full" />
          <button className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-background/30 backdrop-blur-md transition-all duration-200 hover:bg-background/60 hover:scale-110"
            onClick={handleLike}>
            <Heart className={`h-3.5 w-3.5 transition-all duration-200 ${isLiked ? "fill-red-400 text-red-400 scale-110" : "text-white"}`} />
          </button>
        </div>

        <div className="p-3">
          <h3 className="truncate text-xs font-semibold tracking-wide transition-colors duration-200"
            style={{ color: hovered || isPlaying ? "var(--primary)" : "var(--foreground)" }}>
            {song.title}
          </h3>
          <div className="mt-1 flex items-center justify-between">
            <span className="truncate text-[10px] text-muted-foreground tracking-wide">{song.user.name}</span>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground ml-2 flex-shrink-0">
              <Headphones className="h-2.5 w-2.5" /><span>{song.listenCount ?? 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DiscoverClient({ songs, categories, userId }: { songs: SongWithRelation[]; categories: string[]; userId: string }) {
  const [activeGenre, setActiveGenre] = useState("all");
  const [activeTag, setActiveTag] = useState("Trending");
  const [searchQuery, setSearchQuery] = useState("");

  const sorted = [...songs].sort((a, b) => {
    if (activeTag === "Trending") return (b._count.likes + (b.listenCount ?? 0)) - (a._count.likes + (a.listenCount ?? 0));
    if (activeTag === "Latest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (activeTag === "Most Played") return (b.listenCount ?? 0) - (a.listenCount ?? 0);
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });

  const filtered = sorted.filter(s => {
    const g = activeGenre === "all" || s.categories.some(c => c.name.toLowerCase() === activeGenre.toLowerCase());
    const q = !searchQuery || (s.title?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) || (s.prompt?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
    return g && q;
  });

  if (songs.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="relative mb-8">
          <div className="h-24 w-24 rounded-full border border-border/40 bg-card shadow-xl" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-3 w-3 rounded-full bg-primary" style={{ boxShadow: "0 0 10px 3px var(--ring)" }} />
          </div>
          <div className="absolute inset-0 rounded-full border border-border/15 scale-[1.3] animate-[spin_14s_linear_infinite]" />
          <div className="absolute inset-0 rounded-full border border-primary/10 scale-[1.6] animate-[spin_20s_linear_infinite_reverse]" />
        </div>
        <div className="reveal-wrap mb-3">
          <h1 className="reveal-inner font-serif italic text-4xl font-light text-foreground tracking-tight">The stage is empty.</h1>
        </div>
        <p className="text-muted-foreground mt-2 max-w-xs text-sm leading-relaxed tracking-wide cinematic-fade delay-1">
          No published songs yet. Be the first to drop a track.
        </p>
        <a href="/create" className="btn-stark mt-7 inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold tracking-wide cinematic-fade delay-2">
          <Sparkles className="h-4 w-4" />Start Creating
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Hero header */}
      <div className="relative overflow-hidden border-b border-border/30 px-6 pt-10 pb-8"
        style={{ background: "linear-gradient(180deg, rgba(212,104,79,0.05) 0%, transparent 100%)" }}>
        <div className="reveal-wrap mb-1">
          <h1 className="reveal-inner font-serif font-light text-5xl tracking-tight text-foreground sm:text-6xl">Discover</h1>
        </div>
        <div className="reveal-wrap">
          <h1 className="reveal-inner font-serif italic text-5xl tracking-tight text-muted-foreground sm:text-6xl delay-1">what&apos;s playing.</h1>
        </div>
        <p className="text-sm text-muted-foreground tracking-wide max-w-md mt-5 cinematic-fade delay-2">
          Explore music crafted by the community — from ambient drifts to driving anthems.
        </p>
        <div className="mt-6 relative max-w-md cinematic-fade delay-3">
          <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by title, prompt, genre…"
            className="w-full rounded-lg border border-border/40 bg-card py-2.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground tracking-wide outline-none transition-all duration-300 focus:border-primary focus:ring-1 focus:ring-primary/20" />
        </div>
      </div>

      <MarqueeTicker />

      {categories.length > 0 && (
        <div className="border-b border-border/20 px-6 py-4">
          <div className="flex gap-2 overflow-x-auto pb-1 fade-edges scrollbar-hide">
            {[{ id: "all", label: "All" }, ...categories.map(c => ({ id: c, label: c }))].map(genre => (
              <button key={genre.id} onClick={() => setActiveGenre(genre.id)}
                className={`flex-shrink-0 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase transition-all duration-300 ripple-click ${
                  activeGenre === genre.id ? "bg-primary text-primary-foreground shadow-md" : "border border-border/50 bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}>
                {genre.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-3 px-6 py-4 border-b border-border/20 overflow-x-auto fade-edges scrollbar-hide">
        {FEATURED_TAGS.map(tag => (
          <button key={tag.label} onClick={() => setActiveTag(tag.label)}
            className={`flex flex-shrink-0 items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold tracking-wide transition-all duration-300 ${
              activeTag === tag.label ? "border-primary/40 bg-primary/10 text-primary" : "border-border/40 bg-card text-muted-foreground hover:border-border hover:text-foreground"
            }`}>
            <tag.icon className={`h-3.5 w-3.5 ${activeTag === tag.label ? "text-primary" : "text-muted-foreground"}`} />
            {tag.label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 text-[10px] text-muted-foreground tracking-[0.15em] uppercase flex-shrink-0">
          <Zap className="h-3 w-3 text-primary" />{filtered.length} tracks
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className="flex items-center gap-4 mb-6">
          {(() => { const T = FEATURED_TAGS.find(t => t.label === activeTag); return T ? <T.icon className="h-4 w-4 text-primary" /> : null; })()}
          <h2 className="font-serif italic text-xl font-light tracking-tight text-foreground shrink-0">{activeTag}</h2>
          <div className="section-rule" />
        </div>

        {filtered.length > 0 ? (
          <div key={`${activeGenre}-${activeTag}`} className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7">
            {filtered.map((song, i) => <DiscoverSongCard key={song.id} song={song} index={i} userId={userId} />)}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center cinematic-fade">
            <Music2 className="mb-4 h-8 w-8 text-muted-foreground" />
            <div className="reveal-wrap justify-center">
              <p className="reveal-inner font-serif italic text-xl font-light text-muted-foreground">Nothing here yet</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground/60 tracking-wide cinematic-fade delay-1">Try a different genre or search term</p>
            <button onClick={() => { setActiveGenre("all"); setSearchQuery(""); }}
              className="mt-4 text-xs text-primary underline underline-offset-4 hover:text-foreground transition-colors">Clear filters</button>
          </div>
        )}

        <div className="mt-14 overflow-hidden rounded-xl border border-border/30 p-8 text-center relative"
          style={{ background: "linear-gradient(135deg, rgba(212,104,79,0.08) 0%, rgba(77,138,126,0.06) 100%)" }}>
          <div className="absolute inset-0 opacity-5"
            style={{ backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 30px, var(--border) 30px, var(--border) 31px)` }} />
          <div className="relative z-10">
            <Mic2 className="mx-auto mb-4 h-7 w-7 text-primary" />
            <div className="reveal-wrap justify-center mb-2">
              <h3 className="reveal-inner font-serif italic text-2xl font-light text-foreground">Ready to create?</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-6 tracking-wide cinematic-fade delay-1">
              Generate your own AI-powered track and share it with the world.
            </p>
            <a href="/create" className="btn-stark inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold tracking-wide cinematic-fade delay-2">
              <Mic2 className="h-4 w-4" />Start Creating
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
