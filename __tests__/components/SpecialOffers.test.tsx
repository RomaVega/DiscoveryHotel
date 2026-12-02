import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { SpecialOffers } from "@/components/sections/SpecialOffers";
import { LanguageProvider } from "@/lib/language-context";
import type { Locale, OffersData } from "@/lib/types";

const data: OffersData = {
  label: "Special offers",
  heading: "Current deals",
  offers: [
    {
      title: "Race offer",
      description: "Stay near the start.",
      price: "15% off",
      image: "/images/spa/spa-oceanfront-massage-candidasa.webp",
      imageAlt: "Massage table",
      active: true,
      link: { href: "/blog/bali-coast-trail", label: { en: "Read the race guide", ru: "Читать гид по забегу" } },
    },
    {
      title: "Plain offer",
      description: "No page behind it.",
      price: "20% off",
      image: "/images/spa/spa-oceanfront-massage-candidasa.webp",
      imageAlt: "Massage table",
      active: true,
    },
  ],
};

describe.each<[Locale, string, string]>([
  ["en", "/blog/bali-coast-trail", "Read the race guide"],
  ["ru", "/ru/blog/bali-coast-trail", "Читать гид по забегу"],
])("SpecialOffers (%s)", (locale, href, label) => {
  it("links an offer to its page, localised, and only when the content gives one", () => {
    const { container } = render(
      <LanguageProvider locale={locale}>
        <SpecialOffers data={data} />
      </LanguageProvider>,
    );
    const links = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href*="/blog/"]'));
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe(href);
    expect(links[0].textContent).toContain(label);
  });

  it("hides the floating Book Now while a card's own button is on screen", () => {
    const { container } = render(
      <LanguageProvider locale={locale}>
        <SpecialOffers data={data} />
      </LanguageProvider>,
    );
    const buttons = Array.from(container.querySelectorAll<HTMLAnchorElement>('a[href^="https://wa.me/"]'));
    expect(buttons).toHaveLength(2);
    for (const b of buttons) expect(b.closest("[data-hides-booking-bar]")).not.toBeNull();
  });
});
