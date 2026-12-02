"use client"; // Uses useEffect + useRef for rAF-driven marquee

import { useEffect, useRef, useCallback, useState } from "react";
import type { ResolvedReview } from "@/lib/types";
import { useLanguage } from "@/lib/language-context";
import { SecondaryButton } from "@/components/common/SecondaryButton";

interface ReviewScrollerProps {
  reviews: ResolvedReview[];
  /** Server-rendered slot for <RatingSummary>, kept out of this client boundary. */
  children?: React.ReactNode;
}

/**
 * Cards rendered into the static HTML. The track is decorative (aria-hidden) and
 * its data already ships in the RSC payload, so server-rendering every card twice
 * duplicated ~150 KB for no gain. A short slice keeps the track at its true
 * height from first paint — avoiding layout shift for the sections below — and
 * leaves something visible if JS never runs. The rest arrive on mount.
 */
const SSR_CARDS = 6;

/**
 * Glyph definitions rendered once per page. The marquee duplicates every card,
 * so inlining these icons per-instance cost ~225 KB of the homepage HTML —
 * <use> references keep it flat as the review count grows.
 */
function IconSprite() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <symbol id="rs-star" viewBox="0 0 24 24">
        {/* Stroke geometry lives here, not on each <use>, so the wrapper stays ~100 bytes */}
        <polygon
          points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </symbol>
    </svg>
  );
}

/** Matches lucide-react's <Star> stroke geometry so the sprite is a drop-in. */
function StarIcon({ className }: { className: string }) {
  return (
    <svg className={`size-3 ${className}`} aria-hidden="true">
      <use href="#rs-star" />
    </svg>
  );
}

function ReviewCard({ review }: { review: ResolvedReview }) {
  return (
    <article
      className="shrink-0 w-72 bg-ivory rounded-md border border-charcoal/8 px-6 py-5 flex flex-col gap-3 select-none"
      aria-label={`Review by ${review.author}`}
    >
      {/* The platform's own score on its own scale — 9.6 / 10 on Booking.com,
          5 / 5 on Google — rather than everything squeezed into five stars. */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-charcoal">
          <StarIcon className="text-logo-gold fill-logo-gold" />
          {review.score}
          <span className="font-normal text-stone">/ {review.scale}</span>
        </span>
        <span className="font-sans text-[11px] font-semibold tracking-wide text-accent-text">{review.platformName}</span>
      </div>

      <p className="font-sans text-[13px] leading-relaxed text-charcoal/80 line-clamp-5">
        &ldquo;{review.text}&rdquo;
      </p>

      <div className="mt-auto pt-2 border-t border-charcoal/8 min-w-0">
        <p className="font-sans text-xs font-semibold text-charcoal truncate">{review.author}</p>
        {review.meta && <p className="font-sans text-[11px] text-stone mt-0.5 truncate">{review.meta}</p>}
        {review.translatedFrom && (
          <p className="font-sans text-[11px] italic text-stone mt-0.5 truncate">{review.translatedFrom}</p>
        )}
      </div>
    </article>
  );
}

/** Pixels per second — mobile is faster since less visible at once */
const SPEED_DESKTOP = 60;
const SPEED_MOBILE = 65;

function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ReviewScroller({ reviews, children }: ReviewScrollerProps) {
  const { tl } = useLanguage();
  // First render must match SSR exactly: the same leading slice, unshuffled.
  // On mount we swap in the full shuffled deck and enable the duplicate set.
  const [cards, setCards] = useState<ResolvedReview[]>(() => reviews.slice(0, SSR_CARDS));
  const [full, setFull] = useState(false);
  useEffect(() => {
    setCards(shuffle(reviews));
    setFull(true);
  }, [reviews]);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const xRef = useRef(0);

  const dragStartXRef = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    pausedRef.current = true;
    dragStartXRef.current = e.clientX;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!pausedRef.current) return;
    const delta = e.clientX - dragStartXRef.current;
    dragStartXRef.current = e.clientX;
    const setWidth = setRef.current?.offsetWidth ?? 0;
    if (!setWidth) return;
    xRef.current += delta;
    if (xRef.current > 0) xRef.current -= setWidth;
    if (xRef.current <= -setWidth) xRef.current += setWidth;
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
  }, []);

  const handleMouseUp = useCallback(() => { pausedRef.current = false; }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    pausedRef.current = true;
    dragStartXRef.current = e.touches[0].clientX;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const delta = e.touches[0].clientX - dragStartXRef.current;
    dragStartXRef.current = e.touches[0].clientX;
    const setWidth = setRef.current?.offsetWidth ?? 0;
    if (!setWidth) return;
    xRef.current += delta;
    if (xRef.current > 0) xRef.current -= setWidth;
    if (xRef.current <= -setWidth) xRef.current += setWidth;
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
  }, []);

  const handleTouchEnd = useCallback(() => { pausedRef.current = false; }, []);

  // Non-passive native listener — prevents browser horizontal scroll/navigation during swipe
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let startX = 0;
    let startY = 0;
    let isHorizontal: boolean | null = null;
    const onStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isHorizontal = null;
    };
    const onMove = (e: TouchEvent) => {
      if (isHorizontal === null) {
        const dx = Math.abs(e.touches[0].clientX - startX);
        const dy = Math.abs(e.touches[0].clientY - startY);
        isHorizontal = dx > dy;
      }
      if (isHorizontal) e.preventDefault();
    };
    track.addEventListener("touchstart", onStart, { passive: true });
    track.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      track.removeEventListener("touchstart", onStart);
      track.removeEventListener("touchmove", onMove);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const set = setRef.current;
    if (!track || !set) return;

    let rafId: number;
    let lastTime = 0;

    const tick = (time: number) => {
      if (lastTime === 0) lastTime = time;
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      if (!pausedRef.current) {
        const speed = window.innerWidth < 768 ? SPEED_MOBILE : SPEED_DESKTOP;
        // Measure each frame in case of resize
        const setWidth = set.offsetWidth;
        xRef.current -= speed * dt;
        // When we've scrolled past one full set, wrap around
        if (xRef.current <= -setWidth) {
          xRef.current += setWidth;
        }
        track.style.transform = `translate3d(${xRef.current}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <section className="py-16 md:py-20 bg-ivory overflow-hidden" aria-label="Guest reviews">
      <IconSprite />

      {/* Eyebrow, heading and verified platform scores — the section's trust
          anchor, server-rendered ahead of the quotes */}
      {children}

      {/* States plainly that the quotes below are curated, which the scores above
          are not. The tint detaches it from the scores caption, so two centred
          grey lines stop reading as one block. */}
      <p className="max-w-7xl mx-auto px-6 mb-8 text-center">
        <span className="inline-block rounded-full bg-parchment px-4 py-1.5 font-sans text-xs text-charcoal/70">
          {tl.reviews.selectedNote}
        </span>
      </p>

      {/* Track — two identical sets; JS scrolls by exact measured pixel width */}
      <div
        ref={trackRef}
        className="flex"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{ willChange: "transform", cursor: "grab" }}
        aria-hidden="true"
      >
        <div ref={setRef} className="flex gap-5 shrink-0 pr-5">
          {cards.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
        {/* Second set only exists to make the loop seamless — no point before hydration */}
        {full && (
          <div className="flex gap-5 shrink-0 pr-5">
            {cards.map((review) => (
              <ReviewCard key={`dup-${review.id}`} review={review} />
            ))}
          </div>
        )}
      </div>

      {/* Screen-reader accessible static list — always the full set, since the
          track above is aria-hidden and this is the section's real content */}
      <ul className="sr-only">
        {reviews.map((review) => (
          <li key={review.id}>
            {review.author}, {review.platformName} {review.score}/{review.scale}: {review.text}
          </li>
        ))}
      </ul>

      {/* The full page: real reviews copied word for word, with their sources. */}
      <div className="mt-10 text-center">
        <SecondaryButton href="/reviews">{tl.guestReviews.readAll}</SecondaryButton>
      </div>
    </section>
  );
}
