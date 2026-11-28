"use client"; // Framer Motion sheen + useLanguage
import { Fragment } from "react";

import { m } from "framer-motion";
import { cn } from "@/lib/utils";
import { PRIMARY_BUTTON_BASE } from "@/components/common/PrimaryButton";
import { useLanguage } from "@/lib/language-context";
import { BOOKING_URL } from "@/lib/booking";
import { trackBookNowClick, type CtaLocation } from "@/lib/track";

interface BookNowButtonProps {
  className?: string;
  onClick?: () => void;
  /**
   * Which surface this instance is. Required, and deliberately not defaulted:
   * every render of this component is a booking CTA worth measuring, and a
   * default would let a new call site ship its taps into an existing bucket
   * where nobody would notice they were the wrong one.
   */
  location: CtaLocation;
  /** Overrides the default "Book Now" wording. Used where the page sells
      something the room engine cannot book — see `serviceForRoute`. */
  label?: string;
  /** Overrides `BOOKING_URL`. Same reason. */
  href?: string;
}

/**
 * The site's booking CTA, in one place.
 *
 * It exists as a component rather than an exported class string because the
 * treatment is no longer a single line — a gradient fill, a white keyline, two
 * shadow layers and an animated sheen — and CLAUDE.md's rule about not
 * hand-copying `PRIMARY_BUTTON_BASE` applies with more force the longer the
 * string gets. The floating button, the navbar, the mobile drawer and the home
 * hero render this same component, so they cannot drift apart.
 *
 * There is one treatment. The hero had an outlined `ghost` variant until Nov
 * 2026: white caps on a `black/30` scrim, letting the video through. The owner
 * found it too quiet to invite a click, and an opaque fill also makes the
 * label's contrast independent of the video frame behind it.
 *
 * The label comes from `nav.bookNow`, the same key the navbar uses, so all
 * three surfaces are one word by construction. They briefly were not: the
 * floating button carried its own `bookingBar.label`, and English ended up
 * saying "Book Stay" in the navbar and "Book Now" on the button.
 */
export function BookNowButton({ className, onClick, label, href, location }: BookNowButtonProps) {
  const { tl } = useLanguage();
  // A "\n" in the label marks where it may break: below `sm` it is set on two
  // lines (a centred pill with a long one-line label runs into the WhatsApp
  // mark on phones), from `sm` it is one line. Two lines at the base's 20px
  // leading would make the pill 64px tall and pull it off the mark's midline,
  // so the leading tightens to 1.15 and the padding to 6px: 2 × 16px + 12px
  // keeps the 44px height. Every phone gets the same two-line pill — a width
  // breakpoint inside the phone range would make it differ from phone to phone.
  const lines = (label ?? tl.nav.bookNow).split("\n");
  const twoLine = lines.length > 1;
  const destination = href ?? BOOKING_URL;

  // Reported in the capture phase so the push lands before GTM's Link Click
  // listener reads `cta_location` — see `trackBookNowClick`. The call site's
  // onClick (the drawer closing) stays on bubble and runs after it, so an
  // unmount there cannot cost the hit. The hit itself cannot throw; see
  // `trackEvent`.
  //
  // No preventDefault and no delay: target="_blank" leaves this document alive,
  // so the beacon goes out on its own while the new tab opens.
  const handleClickCapture = () => trackBookNowClick(location, destination);

  return (
    <a
      href={destination}
      target="_blank"
      rel="noopener noreferrer"
      onClickCapture={handleClickCapture}
      onClick={onClick}
      // Mirrors `location` on the anchor for debugging and DOM inspection. GTM
      // v6 reads `cta_location` from the `book_now_click` push, not from this.
      data-cta-location={location}
      className={cn(
        PRIMARY_BUTTON_BASE,
        // relative + overflow-hidden + isolate contain the sheen to the pill's
        // rounded shape and keep it under the label.
        "relative overflow-hidden isolate",
        // A vertical teal gradient rather than the flat fill: it gives the pill
        // a little dimension without changing its size. Both stops are
        // documented button fills and both hold the base's charcoal label —
        // measured 7.36:1 on brand-teal at the top and 7.23:1 lower down.
        //
        // The label stays charcoal. espresso was tried and is warmer but
        // measurably dimmer (6.64 / 5.86); white would be 2.41:1 and is the
        // exact regression PrimaryButton already fixed once.
        "bg-gradient-to-b from-brand-teal to-cta-teal",
        // normal-case because the label is written "Book Now", not shouted.
        "normal-case",
        // Three layers in one box-shadow rather than a border or Tailwind's
        // `ring`: a border would add 2px and break both the 44px height and the
        // midline alignment with the WhatsApp mark, and `ring` is also
        // box-shadow, so it would fight this declaration.
        //
        //  1. a white hairline keyline — the same construction the WhatsApp logo
        //     already has, so the pair reads as one set. 1.13:1 on the sand page
        //     (invisible where nothing is needed) and 15.56:1 over a dark photo,
        //     which is where it earns its keep. Deliberately weak against the
        //     fill (2.41:1) so it stays a keyline and never becomes an outline.
        //  2. a tight shadow to seat the edge.
        //  3. a wide soft one for the lift.
        "shadow-[0_0_0_1px_rgba(255,255,255,0.65),0_2px_6px_rgba(0,0,0,0.16),0_8px_24px_rgba(0,0,0,0.18)]",
        twoLine && "text-center max-sm:py-1.5 max-sm:leading-[1.15]",
        className
      )}
    >
      <span className="relative z-10">
        {lines.map((line, i) => (
          <Fragment key={i}>
            {/* The space keeps the words apart from `sm`, where the <br> is hidden. */}
            {i > 0 && <><br className="sm:hidden" />{" "}</>}
            {line}
          </Fragment>
        ))}
      </span>
      {/* Sheen. Decorative, transform-only, and long-delayed: a highlight that
          crosses once every few seconds reads as a catch of light, while a fast
          or frequent one reads as a banner ad. Framer Motion so `MotionConfig
          reducedMotion="user"` in MotionProvider drops it for anyone who asks —
          a CSS keyframe would need its own query. */}
      <m.span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1/3 -translate-x-full skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
        animate={{ x: ["0%", "460%"] }}
        transition={{ duration: 1.15, ease: "easeInOut", repeat: Infinity, repeatDelay: 4.5 }}
      />
    </a>
  );
}
