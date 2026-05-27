"use client";

import { useState, useEffect, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Loader2, Mic2, Plus, Wand2 } from "lucide-react";
import { Switch } from "../ui/switch";
import { toast } from "sonner";
import { generateSong, type GenerateRequest } from "~/actions/generation";

const inspirationTags = [
  "80s synth-pop",
  "Acoustic ballad",
  "Epic movie score",
  "Lo-fi hip hop",
  "Driving rock anthem",
  "Summer beach vibe",
];

const styleTags = [
  "Industrial rave",
  "Heavy bass",
  "Orchestral",
  "Electronic beats",
  "Funky guitar",
  "Soulful vocals",
  "Ambient pads",
];

function TagChip({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="tag-chip flex flex-shrink-0 items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground hover:text-primary-foreground active:scale-95"
    >
      <Plus className="h-2.5 w-2.5" />
      {label}
    </button>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
      <div className="h-[2px] w-2 rounded-full bg-primary" />
      {children}
    </label>
  );
}

export function SongPanel() {
  const [mode, setMode] = useState<"simple" | "custom">("simple");
  const [description, setDescription] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [lyricsMode, setLyricsMode] = useState<"write" | "auto">("write");
  const [lyrics, setLyrics] = useState("");
  const [styleInput, setStyleInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleStyleInputTagClick = (tag: string) => {
    const currentTags = styleInput
      .split(", ")
      .map((s) => s.trim())
      .filter((s) => s);
    if (!currentTags.includes(tag)) {
      setStyleInput(styleInput.trim() === "" ? tag : styleInput + ", " + tag);
    }
  };

  const handleInspirationTagClick = (tag: string) => {
    const currentTags = description
      .split(", ")
      .map((s) => s.trim())
      .filter((s) => s);
    if (!currentTags.includes(tag)) {
      setDescription(description.trim() === "" ? tag : description + ", " + tag);
    }
  };

  const handleCreate = async () => {
    if (mode === "simple" && !description.trim()) {
      toast.error("Please describe your song before creating.");
      return;
    }
    if (mode === "custom" && !styleInput.trim()) {
      toast.error("Please add some styles for your song.");
      return;
    }

    let requestBody: GenerateRequest;

    if (mode === "simple") {
      requestBody = { fullDescribedSong: description, instrumental };
    } else {
      const prompt = styleInput;
      if (lyricsMode === "write") {
        requestBody = { prompt, lyrics, instrumental };
      } else {
        requestBody = { prompt, describedLyrics: lyrics, instrumental };
      }
    }

    try {
      setLoading(true);
      await generateSong(requestBody);
      setDescription("");
      setLyrics("");
      setStyleInput("");
    } catch {
      toast.error("Failed to generate song");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full flex-col border-r border-border/50 bg-card lg:w-80">
      {/* Header strip */}
      <div className="flex items-center gap-2.5 border-b border-border/50 px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-primary">
          <Mic2 className="h-4 w-4" />
        </div>
        <div>
          <span className="text-sm font-bold tracking-wide text-foreground">New Track</span>
          <p className="text-[10px] text-muted-foreground tracking-wide">Define your sound</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <Tabs
          value={mode}
          onValueChange={(value) => setMode(value as "simple" | "custom")}
        >
          {/* Luxury sliding tabs */}
          <div className="relative flex border-b border-border/30 mb-5">
            {(["simple", "custom"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`relative flex-1 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all duration-400 ${
                  mode === tab ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
                style={{ transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" }}
              >
                {tab === "simple" ? "Quick Mode" : "Pro Mode"}
              </button>
            ))}
            {/* Sliding underline indicator */}
            <div
              className="absolute bottom-0 left-0 h-[2px] bg-primary rounded-full transition-all duration-500"
              style={{
                width: "50%",
                transform: mode === "custom" ? "translateX(100%)" : "translateX(0%)",
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
          </div>

          {/* Animated content area — key forces re-mount with fresh cinematic-fade animation */}
          <div
            key={mode}
            className="space-y-5"
            style={{ animation: "cine-fade 0.5s cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
          <TabsContent value="simple" className="mt-0 space-y-5 data-[state=inactive]:hidden">
            <div className="flex flex-col gap-2">
              <FieldLabel>Describe Your Song</FieldLabel>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. A dreamy lo-fi hip hop song, perfect for studying or relaxing at dusk…"
                className="min-h-[120px] resize-none rounded-lg border-border/40 bg-background text-sm tracking-wide focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20 placeholder:tracking-wide"
              />
            </div>

            {/* Instrumental toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground tracking-wide">Instrumental only</span>
              <Switch
                checked={instrumental}
                onCheckedChange={setInstrumental}
              />
            </div>

            {/* Inspiration chips */}
            <div className="flex flex-col gap-2">
              <FieldLabel>Inspiration</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {inspirationTags.map((tag) => (
                  <TagChip
                    key={tag}
                    label={tag}
                    onClick={() => handleInspirationTagClick(tag)}
                  />
                ))}
              </div>
            </div>

            {/* Jump to pro mode */}
            <button
              type="button"
              onClick={() => setMode("custom")}
              className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground tracking-wide underline-offset-4 hover:text-primary hover:underline transition-colors"
            >
              <Wand2 className="h-3 w-3" />
              Add custom lyrics or styles
            </button>
          </TabsContent>

          <TabsContent value="custom" className="mt-0 space-y-5 data-[state=inactive]:hidden">
            {/* Lyrics */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <FieldLabel>Lyrics</FieldLabel>
                <div className="flex items-center gap-0.5 rounded-full border border-border/40 bg-background p-0.5">
                  {(["auto", "write"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setLyricsMode(m);
                        setLyrics("");
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider transition-all duration-300 ${
                        lyricsMode === m ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {m === "auto" ? "AI Write" : "I'll Write"}
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                placeholder={
                  lyricsMode === "write"
                    ? "Paste or write your lyrics here…"
                    : "Describe your lyrics, e.g. a sad song about lost love…"
                }
                value={lyrics}
                onChange={(e) => setLyrics(e.target.value)}
                className="min-h-[100px] resize-none rounded-lg border-border/40 bg-background text-sm tracking-wide focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20 placeholder:tracking-wide"
              />
            </div>

            {/* Instrumental toggle */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground tracking-wide">Instrumental only</span>
              <Switch checked={instrumental} onCheckedChange={setInstrumental} />
            </div>

            {/* Styles */}
            <div className="flex flex-col gap-2">
              <FieldLabel>Style Tags</FieldLabel>
              <Textarea
                placeholder="e.g. heavy bass, lo-fi, 90s R&B…"
                value={styleInput}
                onChange={(e) => setStyleInput(e.target.value)}
                className="min-h-[60px] resize-none rounded-lg border-border/40 bg-background text-sm tracking-wide focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/20 placeholder:tracking-wide"
              />
              <div className="flex flex-wrap gap-2">
                {styleTags.map((tag) => (
                  <TagChip
                    key={tag}
                    label={tag}
                    onClick={() => handleStyleInputTagClick(tag)}
                  />
                ))}
              </div>
            </div>
          </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* ── Create button ── */}
      <div className="border-t border-border/50 p-4">
        <Button
          id="create-song-btn"
          onClick={handleCreate}
          disabled={loading}
          className="btn-stark w-full font-semibold tracking-[0.08em] shadow-sm transition-all active:scale-97 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating…
            </>
          ) : (
            <>
              <Mic2 className="mr-2 h-4 w-4" />
              Create Track
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
