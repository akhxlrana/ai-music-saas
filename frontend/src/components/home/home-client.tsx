"use client";
import { useEffect, useRef, useState } from "react";
import { authClient } from "~/lib/auth-client";
import { Mic2, Music2, Download, Globe, Zap, Sparkles, ArrowDown, Check, ChevronRight, Headphones, FileText, Wand2 } from "lucide-react";

function useScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fn = () => { setY(el.scrollTop); setPct(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)); };
    el.addEventListener("scroll", fn, { passive: true });
    return () => el.removeEventListener("scroll", fn);
  }, []);
  return { ref, y, pct };
}

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setV(true); obs.disconnect(); } }, { threshold: 0.12 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, v };
}

function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting && !started.current) {
        started.current = true;
        const step = target / 100;
        let c = 0;
        const t = setInterval(() => { c += step; if (c >= target) { setN(target); clearInterval(t); } else setN(Math.floor(c)); }, 16);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return <span ref={ref}>{n.toLocaleString()}{suffix}</span>;
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  left: `${8 + (i * 6.5) % 85}%`,
  top: `${10 + (i * 11) % 75}%`,
  delay: `${i * 1.1}s`,
  dur: `${4 + (i % 4)}s`,
  drift: `${-30 + (i % 5) * 18}px`,
  rot: `${-15 + (i % 6) * 9}deg`,
  emoji: ["♪", "♩", "♫", "♬", "𝄞"][i % 5],
}));

const FEATURES = [
  { icon: Wand2, title: "Describe it, hear it", desc: "Type 'rainy lo-fi piano' and receive a complete, original track in moments. Zero music theory required.", color: "#d4684f" },
  { icon: FileText, title: "Custom or AI lyrics", desc: "Write your own lyrics, describe them in plain English, or let AI write from scratch. Full vocal or fully instrumental — your call.", color: "#4d8a7e" },
  { icon: Music2, title: "50+ genres", desc: "Lo-fi, orchestral, hip-hop, metal, jazz fusion, bossa nova — Beat Studio spans the full musical spectrum.", color: "#c09a6a" },
  { icon: Zap, title: "Two variants instantly", desc: "Every generation creates two uniquely styled takes at different guidance levels so you always have options.", color: "#d4684f" },
  { icon: Globe, title: "Publish to community", desc: "Share your best tracks on the Discover feed. Let others play, like, and get inspired by your AI creations.", color: "#4d8a7e" },
  { icon: Download, title: "Download freely", desc: "Every track you create is yours. Download in full quality with no hidden fees, no royalties, no strings.", color: "#c09a6a" },
];

const PRICING = [
  { price: "$10", credits: 10, sessions: 5, highlight: false, productId: "1afff606-033a-4e6e-b5a4-a5ab57ceec96" },
  { price: "$15", credits: 25, sessions: 12, highlight: true, productId: "74577ed0-3226-490b-9fc0-1b70a2dbbdef" },
  { price: "$20", credits: 50, sessions: 25, highlight: false, productId: "c0650732-744d-4f7b-a1f3-06a531dc7f31" },
];

function Blob({ cls, style }: { cls: string; style: React.CSSProperties }) {
  return <div className={`absolute rounded-full blur-[120px] pointer-events-none ${cls}`} style={style} />;
}

function VinylRecord({ spin }: { spin: boolean }) {
  return (
    <div className={`relative h-56 w-56 sm:h-72 sm:w-72 rounded-full vinyl-glow ${spin ? "vinyl-spin" : ""}`}
      style={{ background: "radial-gradient(circle at 35% 35%, #1e2e30, #0a1214)" }}>
      {[0.78, 0.62, 0.46, 0.30].map((s, i) => (
        <div key={i} className="absolute inset-0 m-auto rounded-full border border-white/5"
          style={{ width: `${s * 100}%`, height: `${s * 100}%` }} />
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-2 border-primary/60 bg-primary/20 flex items-center justify-center">
          <div className="h-3 w-3 rounded-full bg-primary" style={{ boxShadow: "0 0 10px 3px rgba(212,104,79,0.6)" }} />
        </div>
      </div>
      <div className="absolute inset-0 rounded-full" style={{ background: "conic-gradient(from 0deg, rgba(212,104,79,0.08) 0deg, transparent 60deg, rgba(77,138,126,0.06) 120deg, transparent 180deg, rgba(212,104,79,0.06) 240deg, transparent 300deg, rgba(212,104,79,0.08) 360deg)" }} />
    </div>
  );
}

function StickyFeatures({ scrollRef }: { scrollRef: React.RefObject<HTMLDivElement> }) {
  const [active, setActive] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const sentinelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = scrollRef.current;
    const observers: IntersectionObserver[] = [];
    sentinelRefs.current.forEach((el, i) => {
      if (!el) return;
      const obs = new IntersectionObserver(([e]) => { if (e?.isIntersecting) setActive(i); }, { root, threshold: 0.5 });
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, [scrollRef]);

  const f = FEATURES[active]!;

  return (
    <div ref={containerRef} className="relative">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden z-10 pointer-events-none">
        <div className="w-full max-w-6xl mx-auto px-6 flex gap-10 items-center pointer-events-auto">
          <div className="w-56 flex-shrink-0 relative">
            <div className="feat-line" style={{ top: `${(active / FEATURES.length) * 100}%`, height: `${100 / FEATURES.length}%` }} />
            {FEATURES.map((ft, i) => (
              <button key={ft.title} onClick={() => setActive(i)}
                className={`w-full text-left pl-5 py-3 text-xs font-semibold tracking-wide transition-all duration-400 ${active === i ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                {ft.title}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0">
            <div key={active} className="cinematic-fade">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}>
                <f.icon className="h-7 w-7" style={{ color: f.color }} />
              </div>
              <h3 className="font-serif font-light text-4xl sm:text-5xl text-foreground mb-4 tracking-tight">{f.title}</h3>
              <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">{f.desc}</p>
              <div className="mt-8 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: f.color }}>
                <div className="h-px flex-1 max-w-[60px]" style={{ background: f.color, opacity: 0.4 }} />
                Feature {active + 1} of {FEATURES.length}
              </div>
            </div>
          </div>
        </div>
      </div>
      {FEATURES.map((_, i) => (
        <div key={i} ref={el => { sentinelRefs.current[i] = el; }} className="h-screen" />
      ))}
    </div>
  );
}

function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 18;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -18;
    el.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) scale(1.03)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = "perspective(900px) rotateX(0) rotateY(0) scale(1)"; };
  return (
    <div ref={ref} onMouseMove={onMove} onMouseLeave={onLeave} className={className}
      style={{ transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)", transformStyle: "preserve-3d" }}>
      {children}
    </div>
  );
}

export function HomeClient({ stats }: { stats?: { totalTracks: number, totalGenres: number } }) {
  const { ref: scrollRef, y: scrollY, pct } = useScroll();
  const [spinning, setSpinning] = useState(false);
  const heroParallax = scrollY * 0.3;
  const { ref: s1, v: v1 } = useReveal();
  const { ref: s2, v: v2 } = useReveal();
  const { ref: s3, v: v3 } = useReveal();

  useEffect(() => { const t = setTimeout(() => setSpinning(true), 800); return () => clearTimeout(t); }, []);

  const handleCheckout = async (productId: string) => {
    try {
      await authClient.checkout({
        products: [productId],
      });
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Failed to initialize checkout. Please try again later.");
    }
  };

  return (
    <div ref={scrollRef} className="relative h-full overflow-y-auto overflow-x-hidden scroll-smooth">
      <div className="grain-overlay" />

      {/* Scroll progress */}
      <div className="fixed left-0 top-0 z-50 h-full w-[3px] pointer-events-none">
        <div className="w-full h-full" style={{ background: "rgba(212,104,79,0.08)" }}>
          <div className="w-full bg-primary transition-none" style={{ height: `${pct * 100}%`, boxShadow: "2px 0 16px rgba(212,104,79,0.5)" }} />
        </div>
      </div>

      {/* Animated blob background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden>
        <div className="dot-grid absolute inset-0 opacity-40" />
        <Blob cls="blob-1 w-[700px] h-[700px] -top-40 -right-40" style={{ background: "radial-gradient(circle, rgba(212,104,79,0.12) 0%, transparent 70%)" }} />
        <Blob cls="blob-2 w-[600px] h-[600px] top-1/2 -left-40" style={{ background: "radial-gradient(circle, rgba(77,138,126,0.1) 0%, transparent 70%)" }} />
        <Blob cls="blob-3 w-[500px] h-[500px] bottom-0 right-1/4" style={{ background: "radial-gradient(circle, rgba(192,154,106,0.08) 0%, transparent 70%)" }} />
      </div>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center z-10 overflow-hidden">
        {/* Particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {PARTICLES.map((p, i) => (
            <span key={i} className="absolute text-primary/50 text-lg select-none"
              style={{ left: p.left, top: p.top, animation: `particle-float ${p.dur} ease-in-out ${p.delay} infinite`, ["--pdrift" as string]: p.drift, ["--prot" as string]: p.rot }}>
              {p.emoji}
            </span>
          ))}
        </div>

        <div className="relative z-10 max-w-5xl" style={{ transform: `translateY(${-heroParallax * 0.12}px)` }}>
          <div className="cinematic-fade mb-6 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            <span className="live-dot h-[5px] w-[5px] rounded-full bg-primary" />AI-Powered Music Generation
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-10 mb-10">
            <VinylRecord spin={spinning} />
            <div className="text-left lg:text-left">
              <div className="reveal-wrap mb-1">
                <h1 className="reveal-inner font-serif font-light text-6xl sm:text-7xl xl:text-8xl tracking-tight">
                  <span className="shimmer-text">Beat Studio</span>
                </h1>
              </div>
              <div className="reveal-wrap">
                <p className="reveal-inner delay-1 font-serif italic font-light text-4xl sm:text-5xl xl:text-6xl tracking-tight text-primary">
                  your sound, imagined.
                </p>
              </div>
              <p className="cinematic-fade delay-2 mt-6 max-w-md text-base text-muted-foreground leading-relaxed tracking-wide">
                Describe what you want to hear. Get two full original AI tracks in moments — no instruments, no studio, no limits.
              </p>
              <div className="cinematic-fade delay-3 mt-8 flex flex-wrap gap-4">
                <a href="/create" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-sm font-semibold tracking-wide text-primary-foreground shadow-lg transition-all duration-300 hover:opacity-90 hover:shadow-[0_0_40px_rgba(212,104,79,0.35)] active:scale-95">
                  Start Creating Free <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
                <a href="/" className="btn-stark inline-flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold tracking-wide">
                  <Headphones className="h-4 w-4" />Discover Music
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground cinematic-fade delay-5">
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em]">Scroll to explore</span>
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </div>
      </section>

      {/* ── DUAL MARQUEE ── */}
      <div className="relative z-10 py-6 border-y border-border/20 overflow-hidden space-y-3">
        <div className="fade-edges overflow-hidden"><div className="marquee-track gap-8 flex items-center">
          {[...Array(2)].flatMap((_, arrIndex) => ["AI Music", "Lo-Fi", "Hip-Hop", "Jazz Fusion", "Orchestral", "Ambient", "Synthwave", "Metal", "Bossa Nova", "Blues", "EDM", "Indie Rock", "Funk", "R&B", "Classical", "Drum & Bass"].map((g, i) => (
            <span key={`${g}-${arrIndex}-${i}`} className="flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-4">{g}<span className="h-1 w-1 rounded-full bg-primary/40" /></span>
          )))}
        </div></div>
        <div className="fade-edges overflow-hidden"><div className="marquee-track-rev gap-8 flex items-center">
          {[...Array(2)].flatMap((_, arrIndex) => ["Generate", "Compose", "Imagine", "Create", "Inspire", "Innovate", "Produce", "Record", "Publish", "Share", "Download", "Listen", "Discover", "Explore"].map((g, i) => (
            <span key={`${g}-${arrIndex}-${i}`} className="flex-shrink-0 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50 flex items-center gap-4">{g}<span className="h-1 w-1 rounded-full bg-primary/20" /></span>
          )))}
        </div></div>
      </div>

      {/* ── STATS ── */}
      <section className="relative z-10 border-b border-border/20 bg-card/10 py-14 backdrop-blur-sm">
        <div ref={s1} className={`mx-auto grid max-w-4xl grid-cols-2 gap-10 px-6 md:grid-cols-4 transition-all duration-1000 ${v1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          {[{ v: stats?.totalTracks || 10000, s: "+", l: "Tracks Created" }, { v: stats?.totalGenres || 50, s: "+", l: "Genres" }, { v: 2, s: "×", l: "Variants per Session" }, { v: 100, s: "", l: "Free Credits on Signup" }].map(st => (
            <div key={st.l} className="text-center">
              <p className="font-serif italic text-4xl font-light text-primary mb-1 tabular-nums"><Counter target={st.v} suffix={st.s} /></p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{st.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── STICKY FEATURES ── */}
      <section className="relative z-10">
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-6 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground mb-4">What you get</p>
          <div className="reveal-wrap justify-center">
            <h2 className="reveal-inner font-serif font-light text-3xl sm:text-5xl tracking-tight text-foreground">
              A full studio, in your browser.
            </h2>
          </div>
        </div>
        <StickyFeatures scrollRef={scrollRef as React.RefObject<HTMLDivElement>} />
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative z-10 border-t border-border/20 bg-card/10 py-28 backdrop-blur-sm">
        <div className="mx-auto max-w-2xl px-6">
          <div ref={s2} className={`transition-all duration-1000 ${v2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="mb-16 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground mb-4">How it works</p>
              <h2 className="font-serif italic font-light text-3xl sm:text-5xl tracking-tight text-foreground">Three steps to your track.</h2>
            </div>
            {[
              { n: "01", t: "Describe your sound", d: "Type a description, choose your mode — full song description, custom lyrics, or AI-written lyrics — and optionally mark it as instrumental." },
              { n: "02", t: "Get two AI variants", d: "Beat Studio generates two uniquely styled takes of your track. Each variant costs 1 credit, so each creative session uses 2 credits total." },
              { n: "03", t: "Download & share", d: "Stream both variants in the app. Download your favourite, publish to the community Discover feed, and repeat.", last: true },
            ].map(s => (
              <div key={s.n} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/8 text-primary font-bold text-xs glow-ring">{s.n}</div>
                  {!s.last && <div className="mt-2 flex-1 w-px bg-gradient-to-b from-primary/30 to-transparent" />}
                </div>
                <div className={`${s.last ? "pb-0" : "pb-10"} pt-1`}>
                  <h4 className="font-semibold text-sm text-foreground tracking-wide mb-1.5">{s.t}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="relative z-10 py-28 px-6">
        <div className="mx-auto max-w-5xl">
          <div ref={s3} className={`transition-all duration-1000 ${v3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
            <div className="mb-6 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground mb-4">Pricing</p>
              <h2 className="font-serif font-light text-3xl sm:text-5xl tracking-tight text-foreground mb-2">Simple credits.</h2>
              <p className="font-serif italic font-light text-3xl sm:text-5xl tracking-tight text-primary">No subscriptions.</p>
            </div>

            <div className="mx-auto mb-10 max-w-sm rounded-2xl border border-primary/30 bg-primary/8 px-6 py-4 flex items-center gap-4 backdrop-blur-sm">
              <Sparkles className="h-6 w-6 flex-shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">100 free credits on signup</p>
                <p className="text-xs text-muted-foreground mt-0.5">~50 generation sessions, no card needed</p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-3 mb-8">
              {PRICING.map(p => (
                <TiltCard key={p.price} className={`relative rounded-2xl border p-7 ${p.highlight ? "border-primary/50 bg-primary/8 shadow-[0_0_50px_rgba(212,104,79,0.12)]" : "border-border/40 bg-card/50 backdrop-blur-sm"}`}>
                  {p.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1 text-[10px] font-bold tracking-[0.15em] text-primary-foreground uppercase">
                        <Sparkles className="h-2.5 w-2.5" />Best Value
                      </span>
                    </div>
                  )}
                  <div className="font-serif text-5xl font-light text-foreground mb-1">{p.price}</div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary mb-5">{p.credits} credits</div>
                  <div className="h-px bg-border/40 mb-5" />
                  {[`${p.credits} song generations`, `~${p.sessions} creative sessions`, "Download all tracks", "Publish to community", "Credits never expire"].map(f => (
                    <div key={f} className="flex items-start gap-2.5 mb-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary" />{f}
                    </div>
                  ))}
                  <button onClick={() => handleCheckout(p.productId)} className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-300 ${p.highlight ? "bg-primary text-primary-foreground hover:opacity-90 shadow-lg hover:shadow-[0_0_30px_rgba(212,104,79,0.3)]" : "btn-stark"}`}>
                    Get Started <ChevronRight className="h-4 w-4" />
                  </button>
                </TiltCard>
              ))}
            </div>

            <div className="rounded-xl border border-border/30 bg-card/40 px-6 py-5 backdrop-blur-sm flex items-start gap-3">
              <Zap className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
              <p className="text-sm text-muted-foreground leading-relaxed">
                Each generation costs <span className="text-primary font-semibold">1 credit</span>. Every &quot;Create&quot; produces <span className="text-primary font-semibold">2 variants</span> = <span className="text-primary font-semibold">2 credits per session</span>. Credits are deducted only on successful generation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative z-10 border-t border-border/20 py-32 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="explore-spotlight" />
        </div>
        <div className="relative z-10 mx-auto max-w-3xl">
          <div className="reveal-wrap justify-center mb-1">
            <h2 className="reveal-inner font-serif font-light text-4xl sm:text-6xl tracking-tight text-foreground">Ready to make</h2>
          </div>
          <div className="reveal-wrap justify-center">
            <h2 className="reveal-inner delay-1 font-serif italic font-light text-4xl sm:text-6xl tracking-tight text-primary">something beautiful?</h2>
          </div>
          <p className="cinematic-fade delay-2 mx-auto mt-8 max-w-md text-sm text-muted-foreground leading-relaxed">
            100 free credits are waiting for you. No credit card, no commitment.
          </p>
          <div className="cinematic-fade delay-3 mt-10 flex flex-wrap items-center justify-center gap-4">
            <a href="/create" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-10 py-4 text-sm font-semibold tracking-wide text-primary-foreground shadow-xl transition-all duration-300 hover:opacity-90 hover:shadow-[0_0_60px_rgba(212,104,79,0.3)] active:scale-95">
              Start Creating — It&apos;s Free <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a href="/" className="btn-stark inline-flex items-center gap-2 rounded-xl px-8 py-4 text-sm font-semibold tracking-wide">
              <Headphones className="h-4 w-4" />Discover Music
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
