// Decorative background: floating question marks (student concerns) and chat bubbles
// (conversations with the institution). Purely visual: aria-hidden, pointer-events: none,
// always behind the content (z-0), and still when the user asks for reduced motion.
//
// Each item is placed in the empty margins of its section; positions are percentages of the
// section, so they scale with the screen. `show` picks the screen sizes an item appears on,
// which keeps phones and tablets uncluttered.

const SHOW = {
  all: "block",
  sm: "hidden sm:block",
  md: "hidden md:block",
  lg: "hidden lg:block",
  xl: "hidden xl:block",
  // Wide screens only: items in the side margins, which are too narrow below ~1360 px.
  wide: "hidden min-[1360px]:block",
  small: "block lg:hidden",
};

// Motion presets: duration (s), drift in px, rotation swing in degrees, direction.
const MOTION = {
  a: { dur: 14, dx: 6, dy: -18, dr: 4 },
  b: { dur: 19, dx: -10, dy: -12, dr: -5 },
  c: { dur: 23, dx: 14, dy: -8, dr: 3 },
  d: { dur: 17, dx: -4, dy: -22, dr: -3 },
  e: { dur: 26, dx: 18, dy: -6, dr: 2 },
};

function floatStyle({ at, motion = "a", delay = 0, rotate = 0, reverse }) {
  const m = MOTION[motion];
  return {
    ...at,
    "--r": `${rotate}deg`,
    "--dr": `${m.dr}deg`,
    "--dx": `${m.dx}px`,
    "--dy": `${m.dy}px`,
    animationDuration: `${m.dur}s`,
    animationDelay: `${-delay}s`,
    animationDirection: reverse ? "alternate-reverse" : "alternate",
  };
}

const TONE = {
  navy: "text-navy",
  slate: "text-slate",
  peach: "text-tangerine-deep",
  paper: "text-paper",
};

export function QMark({ size, tone = "navy", opacity = 0.16, show = "all", blur, ...float }) {
  return (
    <span
      className={`cv-float absolute font-display leading-none select-none ${TONE[tone]} ${SHOW[show]}`}
      style={{ ...floatStyle(float), fontSize: size, opacity, filter: blur ? `blur(${blur}px)` : undefined }}
    >
      ?
    </span>
  );
}

// kind: "outline" (empty outline), "dots" (typing indicator), "lines" (message lines).
// glass: translucent soft-white fill with a light blur (used on a few bubbles only).
export function Bubble({ w, h, kind = "outline", tone = "navy", glass, opacity = 0.5, flip, show = "all", ...float }) {
  const corner = flip ? "rounded-br-md" : "rounded-bl-md";
  const look = glass
    ? "cv-glass"
    : tone === "peach"
      ? "border border-tangerine-deep/45 bg-tangerine/10"
      : tone === "ice"
        ? "border border-paper/70 bg-ice/60"
        : "border border-navy/25";
  return (
    <span className={`cv-float absolute rounded-2xl ${corner} ${look} ${SHOW[show]}`} style={{ ...floatStyle(float), width: w, height: h, opacity }}>
      {kind === "dots" && (
        <span className="absolute inset-0 flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="cv-typing h-1.5 w-1.5 rounded-full bg-navy/50" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </span>
      )}
      {kind === "lines" && (
        <span className="absolute inset-x-[18%] top-1/2 flex -translate-y-1/2 flex-col gap-1.5">
          <span className="h-[3px] w-full rounded-full bg-navy/25" />
          <span className="h-[3px] w-2/3 rounded-full bg-navy/20" />
        </span>
      )}
    </span>
  );
}

// Soft blurred light behind a section.
export function Glow({ at, size, color, show = "all" }) {
  return <span className={`absolute rounded-full ${SHOW[show]}`} style={{ ...at, width: size, height: size, background: color, filter: "blur(60px)" }} />;
}

export function DecorLayer({ children, className = "" }) {
  return (
    <div className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`} aria-hidden="true">
      {children}
    </div>
  );
}

// The hero: question marks slightly more noticeable than the bubbles.
export function HeroDecor() {
  return (
    <DecorLayer>
      <Glow at={{ right: "-6%", top: "-14%" }} size="30rem" color="rgb(255 177 122 / 0.30)" />
      <Glow at={{ left: "-10%", bottom: "-6%" }} size="26rem" color="rgb(138 185 201 / 0.40)" />
      <Glow at={{ left: "38%", top: "30%" }} size="18rem" color="rgb(130 149 169 / 0.14)" show="lg" />

      {/* Question marks */}
      <QMark size="11rem" tone="navy" opacity={0.07} at={{ left: "0.5%", top: "26%" }} rotate={-10} motion="e" show="wide" />
      <QMark size="3.4rem" tone="slate" opacity={0.42} at={{ left: "27%", top: "1.5%" }} rotate={12} motion="a" delay={3} show="lg" />
      <QMark size="2.2rem" tone="peach" opacity={0.55} at={{ left: "50%", top: "4%" }} rotate={-8} motion="b" delay={7} show="lg" />
      <QMark size="14rem" tone="peach" opacity={0.2} at={{ right: "0.5%", top: "4%" }} rotate={14} motion="c" delay={5} show="wide" blur={0.5} />
      <QMark size="4.4rem" tone="navy" opacity={0.13} at={{ left: "44%", bottom: "4%" }} rotate={8} motion="d" delay={9} show="lg" />
      <QMark size="2.6rem" tone="slate" opacity={0.35} at={{ right: "4%", bottom: "5%" }} rotate={-14} motion="a" delay={11} show="md" />
      <QMark size="1.8rem" tone="navy" opacity={0.22} at={{ left: "1.5%", bottom: "16%" }} rotate={-6} motion="b" delay={2} show="wide" />
      {/* Phones: three quiet marks in the corners only. */}
      <QMark size="3rem" tone="slate" opacity={0.3} at={{ right: "5%", top: "1.5%" }} rotate={12} motion="a" show="all" />
      <QMark size="2.2rem" tone="peach" opacity={0.5} at={{ left: "6%", bottom: "1.5%" }} rotate={-10} motion="b" delay={4} show="all" />

      {/* Chat bubbles */}
      <Bubble w={78} h={46} kind="dots" glass opacity={0.85} at={{ left: "37%", top: "4.5%" }} motion="c" delay={6} show="lg" />
      <Bubble w={64} h={38} kind="outline" tone="navy" opacity={0.35} flip at={{ left: "57%", top: "2%" }} motion="e" delay={2} show="lg" />
      <Bubble w={80} h={48} kind="lines" glass opacity={0.8} at={{ left: "0.5%", top: "62%" }} motion="a" delay={8} show="wide" />
      <Bubble w={58} h={36} kind="outline" tone="peach" opacity={0.6} at={{ left: "30%", bottom: "5%" }} motion="d" delay={12} show="lg" />
      <Bubble w={70} h={42} kind="dots" tone="ice" opacity={0.75} flip at={{ right: "14%", bottom: "9%" }} motion="b" delay={5} show="xl" />
      <Bubble w={52} h={32} kind="outline" tone="navy" opacity={0.28} flip at={{ right: "1.5%", top: "48%" }} motion="c" delay={14} show="wide" />
      <Bubble w={56} h={34} kind="dots" glass opacity={0.8} flip at={{ left: "52%", top: "0.6%" }} motion="d" delay={3} show="small" />
    </DecorLayer>
  );
}
