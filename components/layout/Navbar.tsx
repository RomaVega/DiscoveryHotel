"use client"; // Uses useState, scroll listener, usePathname

import { useState, useEffect, useCallback, useRef } from "react";
import { LocalizedLink as Link } from "@/components/common/LocalizedLink";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X, BedDouble, Utensils, Sparkles, Compass, Percent, Camera, Info } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";
import { LanguageSelector } from "@/components/layout/LanguageSelector";
import { BookNowButton } from "@/components/common/BookNowButton";

interface NavbarProps {
  alwaysVisible?: boolean;
  scrollThreshold?: number; // pixels from top before navbar appears, default 80
  /** Hold the logo/brand text back until the hero has scrolled fully out of
      view — for pages whose hero already carries the full brand block, so the
      bar doesn't duplicate it while both are on screen. */
  brandAfterHero?: boolean;
}

/** Shared brand text */
function BrandText({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      // Scales down instead of colliding with the absolutely-positioned logo and
      // hamburger: at high OS display scaling the CSS viewport gets narrow enough
      // that a fixed 17px wordmark runs under both. Capped at 17px from 500px up,
      // so nothing changes on a normal phone or desktop. Cormorant 700 (the
      // --font-serif-bold instance): at 600 the small caps read thin (owner,
      // Nov 2026).
      className="block font-[family-name:var(--font-serif-bold)] font-bold text-black tracking-[0.06em] min-[400px]:tracking-widest uppercase leading-tight text-[clamp(0.6875rem,3.4vw,17px)] text-center"
      // The hotel's name is a proper noun. Without this, Edge's translator
      // renders it "Открытие Орловского" for Russian visitors.
      translate="no"
    >
      <span className="block">Orlowsky</span>
      <span className="block">Discovery Candidasa</span>
    </Link>
  );
}

/** Shared brand logo — absolute left on mobile, inline on desktop */
function BrandLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="absolute left-8 top-1/2 -translate-y-1/2 lg:static lg:translate-y-0"
      translate="no"
    >
      <Image
        src="/images/logo/logo-dark.webp"
        alt="Orlowsky Discovery Hotel"
        width={44}
        height={44}
        className="object-contain shrink-0"
      />
    </Link>
  );
}

export function Navbar({ alwaysVisible = false, scrollThreshold = 80, brandAfterHero = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(alwaysVisible);
  const [heroPassed, setHeroPassed] = useState(!brandAfterHero);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const { tl } = useLanguage();
  const pathname = usePathname();

  const links = [
    { label: tl.nav.spa, href: "/spa", icon: Sparkles },
    { label: tl.nav.rooms, href: "/rooms", icon: BedDouble },
    { label: tl.nav.dining, href: "/dining", icon: Utensils },
    { label: tl.nav.experiences, href: "/experiences", icon: Compass },
    { label: tl.nav.gallery, href: "/gallery", icon: Camera },
    { label: tl.nav.offers, href: "/offers", icon: Percent },
    { label: tl.nav.about, href: "/about", icon: Info },
  ];

  useEffect(() => {
    if (alwaysVisible) { setScrolled(true); return; }
    const onScroll = () => setScrolled(window.scrollY > scrollThreshold);
    onScroll(); // sync initial state — on reload the page may already be scrolled past the threshold
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [alwaysVisible, scrollThreshold]);

  // The hero hides its own brand block (logo + title) as soon as it stops covering the
  // viewport — see `atTop` in HeroImage. Mirror that exact geometry test so the bar's brand
  // takes over at that same instant. Waiting for the hero to leave the viewport entirely
  // (the old IntersectionObserver) left a scrolled bar with neither brand for a whole
  // screen of scrolling on mobile, where the hero is a full-height video.
  useEffect(() => {
    if (!brandAfterHero) { setHeroPassed(true); return; }
    const hero = document.querySelector("#main-content > section");
    if (!hero) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      setHeroPassed(hero.getBoundingClientRect().bottom < window.innerHeight - 2);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update(); // sync initial state on reload (e.g. restored scroll position)

    document.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
    };
  }, [brandAfterHero]);

  // Scroll-locked footer push: every scroll tick writes an instant transform so the footer
  // pixel-locks the navbar. The slide-down entrance is a CSS keyframe animation applied via
  // className when `scrolled` is true — animations override inline transform during their run,
  // so the push and the entrance don't race for the same property.
  useEffect(() => {
    const footer = document.querySelector("footer");
    const header = headerRef.current;
    if (!footer || !header) return;
    let rafId = 0;
    const update = () => {
      const navH = header.offsetHeight || 64;
      const footerTop = footer.getBoundingClientRect().top;
      const push = Math.max(0, Math.min(navH, navH - footerTop));
      header.style.transform = `translateY(-${push}px)`;
    };
    const onScroll = () => { rafId = requestAnimationFrame(update); };
    window.addEventListener("scroll", onScroll, { passive: true });
    update(); // sync on mount in case page loads near footer
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarW}px`;
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const handleBrandClick = useCallback(() => {
    closeMenu();
    if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [closeMenu, pathname]);

  // `links` holds locale-agnostic hrefs ("/rooms") while LocalizedLink renders
  // the prefixed path ("/ru/rooms"), so the prefix has to come off before the
  // comparison — otherwise nothing is ever active on a Russian route.
  const isActive = (href: string) => {
    const path = pathname.replace(/^\/ru(?=\/|$)/, "") || "/";
    return path === href || (href !== "/" && path.startsWith(href + "/"));
  };

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-[background-color,opacity,box-shadow] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
          scrolled
            ? "bg-parchment shadow-sm opacity-100"
            : "lg:opacity-0 lg:pointer-events-none pointer-events-auto"
        )}
      >
        <a
          href="#main-content"
          // charcoal, not white: white on this fill is 2.41:1, and a skip link
          // that fails contrast defeats the point of having one. charcoal is
          // 7.21:1 on the same teal.
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-brand-teal text-charcoal px-4 py-2 font-sans text-sm"
        >
          {tl.nav.skipToContent}
        </a>

        <nav className="relative max-w-7xl mx-auto flex items-center justify-center lg:justify-between px-8 lg:px-6 py-3">
          {/* Logo — absolute on mobile, static on desktop, fades independently */}
          <div className={cn(
            "transition-opacity duration-500 lg:hidden",
            scrolled && heroPassed ? "opacity-100" : "opacity-0 pointer-events-none"
          )}>
            <BrandLogo onClick={handleBrandClick} />
          </div>
          {/* Brand text + logo on desktop */}
          <div
            className={cn(
              "hidden lg:flex items-center gap-2 transition-all duration-500",
              scrolled && heroPassed
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-2 pointer-events-none"
            )}
          >
            <BrandLogo onClick={handleBrandClick} />
            <BrandText onClick={handleBrandClick} />
          </div>
          {/* Brand text mobile — fades with slide. px-14 reserves the gutters the
              absolutely-positioned logo (left) and hamburger (right) sit in, so the
              centred wordmark can never overlap them however narrow the viewport. */}
          <div
            className={cn(
              "lg:hidden flex-1 min-w-0 px-14 text-center transition-all duration-500",
              scrolled && heroPassed
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-2 pointer-events-none"
            )}
          >
            <BrandText onClick={handleBrandClick} />
          </div>

          {/* Desktop navigation */}
          {/* gap-3 between lg and xl: at 1024 the RU labels leave the brand block 25px
              short of its natural width, and it answers by wrapping "Discovery
              Candidasa" onto two lines. Ten items means nine gaps, so the 4px
              buys back 36px — enough for the wordmark to stay on one line. */}
          <ul className="hidden lg:flex items-center gap-3 xl:gap-6">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "group relative whitespace-nowrap font-sans text-[13px] xl:text-sm font-medium tracking-wide transition-colors duration-200 focus-visible:outline-none",
                    isActive(link.href)
                      ? "text-charcoal"
                      : "text-charcoal/60 hover:text-charcoal focus-visible:text-charcoal"
                  )}
                >
                  {link.label}
                  {/* Teal beam drawn left to right on hover or keyboard focus,
                      and left drawn on the current page. It doubles as the
                      focus indicator, so the outline goes. scale, not width:
                      only transform and opacity animate. Reduced motion shows
                      the beam without the draw. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-0 -bottom-1 h-0.5 origin-left rounded-full bg-brand-teal motion-safe:transition-[scale] motion-safe:duration-300 motion-safe:ease-out",
                      !isActive(link.href) && "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                    )}
                  />
                </Link>
              </li>
            ))}

            <li className="h-4 w-px bg-charcoal/20" aria-hidden="true" />

            <li>
              <LanguageSelector variant="dark" />
            </li>

            <li>
              {/* The same BookNowButton the floating button and the drawer use,
                  trimmed to the bar's own footprint: px-5 py-2 text-xs keeps the
                  height the slim navbar was built around, while the gradient,
                  keyline, shadow and sheen come from the shared component. */}
              <BookNowButton location="navbar" className="whitespace-nowrap shrink-0 px-5 py-2 text-xs" />
            </li>
          </ul>

          {/* Mobile right side — hamburger absolute so brand stays centered.
              Over the hero it is full white with a heavier stroke and a tight
              dark shadow: it used to be thin lines at 40% opacity, which
              vanished into bright frames of the hero video (owner, Nov 2026;
              a dark disc behind it was tried and rejected). 44px tap target. */}
          <div className="lg:hidden absolute right-8 top-1/2 -translate-y-1/2">
            <button
              className={cn(
                "flex size-11 items-center justify-center -mr-2.5 focus-visible:ring-2 focus-visible:ring-brand-teal transition-[color,filter] duration-300",
                scrolled
                  ? "text-charcoal"
                  : "text-white [filter:drop-shadow(0_0_1px_rgba(0,0,0,0.8))_drop-shadow(0_1px_4px_rgba(0,0,0,0.6))]"
              )}
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={28} strokeWidth={2.5} />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <m.div
            className="fixed inset-0 z-[60] flex flex-col bg-parchment lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            {/* Header row — identical to navbar */}
            <div className="relative flex items-center justify-center px-8 py-3 border-b border-charcoal/20 shrink-0">
              <BrandLogo onClick={handleBrandClick} />
              <div className="flex-1 min-w-0 px-14 text-center">
                <BrandText onClick={handleBrandClick} />
              </div>
              <button
                onClick={closeMenu}
                aria-label="Close menu"
                className="absolute right-8 top-1/2 -translate-y-1/2 p-2 -mr-2 text-charcoal/60 hover:text-charcoal transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Nav links — centered in full remaining space */}
            <nav className="flex-1 min-h-0 overflow-y-auto flex flex-col px-8 pt-8 pb-2 text-center">
              {/* my-auto, not justify-center: centres the list when there is room,
                  but lets it scroll instead of clipping when there is not — a
                  justify-center scroll container clips its own top. */}
              <div className="w-full my-auto">
                {links.map((link, i) => (
                  <m.div
                    key={link.href}
                    className="w-full"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: 0.08 + i * 0.05,
                      ease: "easeOut",
                    }}
                  >
                    <Link
                      href={link.href}
                      onClick={closeMenu}
                      className={cn(
                        "flex items-center justify-center py-4 font-serif text-2xl font-semibold tracking-wide transition-colors duration-200",
                        // Full charcoal, not /70: the 600 weight was already there, but a
                        // 70% grey read as thin to the 35–50 guests (13.6:1 vs 5.7:1 on
                        // parchment). The current page is marked by colour instead.
                        isActive(link.href) ? "text-accent-text" : "text-charcoal hover:text-accent-text"
                      )}
                    >
                      {/* The icon is in flow, not absolute: absolute kept the
                          label on the drawer's centre line but hung the icon
                          outside it, so the group you actually read sat 14px
                          left of centre on every row. gap-2 reproduces the
                          spacing -left-7 used to give. */}
                      <span className="inline-flex items-center gap-2">
                        <link.icon size={20} strokeWidth={1.5} className="text-brand-teal shrink-0" />
                        {link.label}
                      </span>
                    </Link>
                    {/* between items only — a rule after the last one dangles,
                        since the first item has none above it */}
                    {/* Fades out at both ends: a hard-edged full-width rule read like a
                        table (owner, Nov 2026); gold variants were tried and rejected. */}
                    {i < links.length - 1 && <div className="h-px opacity-30 bg-[linear-gradient(90deg,transparent,var(--color-charcoal)_30%,var(--color-charcoal)_70%,transparent)]" />}
                  </m.div>
                ))}
              </div>
            </nav>

            {/* Bottom actions — pinned to bottom. The rule marks where the links
                end and the gradient deepens toward the bottom edge, so the block
                reads as resting rather than floating; pb tracks the home-indicator
                inset rather than a fixed 2rem, so the actions sit as low as the
                device allows and leave the links room above. */}
            <div className="shrink-0 px-8 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-charcoal/5 to-transparent">
              {/* One row, not a column: the CTA stays on the drawer's centre line
                  with the brand and the links, and the language pill sits on the
                  right rail at the same x as the header's close button, so it
                  reads as chrome rather than as a third item in the content
                  column. Absolute rather than a flex sibling — as a sibling its
                  width would push the CTA off centre, and the two only just clear
                  each other at 360px with the Russian label. */}
              <div className="relative flex items-center justify-center">
                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.45 }}
                >
                  <BookNowButton location="drawer" />
                </m.div>
                <m.div
                  className="absolute inset-y-0 right-0 flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.55 }}
                >
                  <LanguageSelector variant="dark" />
                </m.div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
