/**
 * Zod schemas for content/*.json. Loaders in lib/content.ts run these at
 * module-load — invalid JSON fails the build with a clear path to the offender.
 *
 * Schemas are kept in lockstep with lib/types.ts manually; the loader signatures
 * declare both the schema-inferred return type AND the matching TypeScript
 * interface, so any drift trips a compile error.
 */

import { z } from "zod";

const localizedString = z.union([
  z.string(),
  z.object({ en: z.string(), ru: z.string() }),
]);

const roomSlide = z.object({
  src: z.string(),
  alt: localizedString,
});

const bookingCtaData = z.object({
  heading: localizedString,
  subtext: localizedString,
  bookingUrl: z.string(),
  fallbackCta: localizedString,
});

const visitCtaData = z.object({
  heading: localizedString,
  subtext: localizedString,
  button: localizedString,
});

const heroData = z.object({
  titleLine1: z.string(),
  titleLine2: z.string(),
  titleLine3: z.string(),
  subtitle: localizedString,
  tagline: localizedString,
  facilities: localizedString,
  image: z.string(),
  imageMobile: z.string().optional(),
  imagePoster: z.string().optional(),
  imageAlt: z.string(),
  video: z.string().optional(),
  videoMobile: z.string().optional(),
});

const welcomeData = z.object({
  label: localizedString,
  heading: localizedString,
  description: localizedString,
  image: z.string(),
  imageAlt: z.string(),
});

const roomCard = z.object({
  title: localizedString,
  description: localizedString,
  image: z.string(),
  imageMobile: z.string().optional(),
  imageAlt: z.string(),
  images: z.array(roomSlide).optional(),
  href: z.string(),
  cta: localizedString.optional(),
  price: localizedString.optional(),
});

const roomsPreviewData = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  rooms: z.array(roomCard),
});

const amenity = z.object({
  icon: z.string(),
  title: localizedString,
  description: localizedString,
  hideMobile: z.boolean().optional(),
  hideDesktop: z.boolean().optional(),
});

const amenitiesData = z.object({
  label: localizedString,
  heading: localizedString,
  items: z.array(amenity),
});

const experienceCard = z.object({
  title: localizedString,
  description: localizedString,
  image: z.string(),
  imageAlt: localizedString,
  href: z.string(),
  external: z.boolean().optional(),
  cta: localizedString.optional(),
  imagePosition: z.string().optional(),
  titleShadow: z.enum(["light", "medium", "strong"]).optional(),
});

const experiencesData = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  items: z.array(experienceCard),
});

/** Internal, locale-agnostic path — LocalizedLink adds /ru. */
const pageLink = z.object({
  href: z.string().regex(/^\/[a-z0-9/-]*$/),
  label: localizedString,
});

const offer = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).optional(),
  title: localizedString,
  description: localizedString,
  price: localizedString,
  image: z.string(),
  imageAlt: z.string(),
  active: z.boolean(),
  badge: localizedString.optional(),
  inclusions: z.array(localizedString).optional(),
  validity: localizedString.optional(),
  terms: localizedString.optional(),
  code: z.string().regex(/^[A-Z0-9-]+$/, "promo codes are upper-case letters, digits and hyphens").optional(),
  link: pageLink.optional(),
});

const offersData = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString.optional(),
  offers: z.array(offer),
});

const galleryImage = z.object({
  src: z.string(),
  alt: z.string(),
  category: z.enum(["villas-rooms", "dining-bar", "grounds-pool", "beach-sea"]).optional(),
  width: z.number().optional(),
  height: z.number().optional(),
});

const galleryPreviewData = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString.optional(),
  images: z.array(galleryImage),
});

export const homePageSchema = z.object({
  hero: heroData,
  welcome: welcomeData,
  roomsPreview: roomsPreviewData,
  amenities: amenitiesData,
  experiences: experiencesData,
  offers: offersData,
  galleryPreview: galleryPreviewData,
  bookingCta: bookingCtaData,
});

const socialLink = z.object({
  platform: z.string(),
  url: z.string(),
  icon: z.string(),
});

const coordinates = z.object({
  lat: z.number(),
  lng: z.number(),
});

const whatsAppContact = z.object({
  label: z.string(),
  number: z.string(),
  greeting: z.string(),
  locale: z.enum(["ru", "en", "all"]),
});

export const contactSchema = z.object({
  hotelName: z.string(),
  stars: z.number(),
  address: z.array(z.string()),
  coordinates,
  whatsapp: z.string(),
  whatsappGreeting: z.string(),
  whatsappContacts: z.array(whatsAppContact),
  email: z.string(),
  socials: z.array(socialLink),
  googleMapsUrl: z.string(),
});

const review = z.object({
  author: localizedString,
  country: z.string().optional(),
  date: z.string(),
  rating: z.number(),
  text: localizedString,
  source: z.enum(["booking", "google"]),
});

const ratingAggregate = z.object({
  platform: z.string(),
  score: z.number().positive(),
  scale: z.union([z.literal(5), z.literal(10)]),
  count: z.number().int().positive(),
  url: z.string().url(),
  verifiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "verifiedOn must be YYYY-MM-DD"),
}).refine((a) => a.score <= a.scale, {
  message: "score cannot exceed its scale",
});

export const reviewsSchema = z.object({
  aggregates: z.array(ratingAggregate),
  reviews: z.array(review),
});

// ── /reviews ────────────────────────────────────────────────────────────────

const reviewLanguage = z.enum(["en", "ru", "de"]);

const guestReviewText = z.object({
  title: z.string().optional(),
  passages: z.array(z.string().min(1)).min(1),
  disliked: z.array(z.string().min(1)).optional(),
});

const guestReview = z.object({
  id: z.string().regex(/^[a-z]+-[a-z]+-\d{4}(-\d{2})?$/, "id is <platform>-<name>-<YYYY[-MM]>"),
  platform: z.enum(["google", "booking", "agoda", "tripadvisor"]),
  author: z.string().min(1),
  country: z.string().optional(),
  travellerType: z.enum(["family", "family-young-children", "couple", "group", "solo"]).optional(),
  room: z.enum(["deluxe-cottage", "two-bedroom-villa", "three-bedroom-villa"]).optional(),
  date: z.string().regex(/^\d{4}(-\d{2})?$/, "date is YYYY-MM (stay) or YYYY").optional(),
  dateKind: z.enum(["stay", "review"]).optional(),
  score: z.number().positive(),
  scale: z.union([z.literal(5), z.literal(10)]),
  language: reviewLanguage,
  text: z.partialRecord(reviewLanguage, guestReviewText),
  reply: z.object({
    language: reviewLanguage,
    text: z.partialRecord(reviewLanguage, z.array(z.string().min(1)).min(1)),
  }).optional(),
  copiedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "copiedOn must be YYYY-MM-DD"),
})
  .refine((r) => r.score <= r.scale, { message: "score cannot exceed its scale" })
  .refine((r) => Boolean(r.date) === Boolean(r.dateKind), { message: "date and dateKind go together" })
  .refine((r) => r.text[r.language] && r.text.en && r.text.ru, {
    message: "text needs the original (text[language]) plus en and ru",
  })
  .refine((r) => {
    // A translation that drops or merges a passage would no longer line up
    // with the original the reader can open beside it.
    const shape = (t?: z.infer<typeof guestReviewText>) =>
      t ? `${t.passages.length}/${t.disliked?.length ?? 0}/${t.title ? 1 : 0}` : null;
    const original = shape(r.text[r.language]);
    return (["en", "ru"] as const).every((l) => shape(r.text[l]) === original);
  }, { message: "every translation must have the same title/passages/disliked shape as the original" })
  .refine((r) => !r.reply || (r.reply.text[r.reply.language] && r.reply.text.en && r.reply.text.ru), {
    message: "reply needs the original plus en and ru",
  });

const pageCopy = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
});

export const guestReviewsPageSchema = z.object({
  heading: localizedString,
  subtext: localizedString,
  heroAlt: localizedString,
  themes: pageCopy.extend({
    items: z.array(z.object({
      title: localizedString,
      review: z.string(),
      quote: z.object({ en: z.string().min(1), ru: z.string().min(1) }),
    })),
  }),
  wall: pageCopy.extend({ note: localizedString }),
  invite: z.object({
    heading: localizedString,
    subtext: localizedString,
    links: z.array(z.object({
      platform: z.enum(["google", "booking", "agoda", "tripadvisor"]),
      label: localizedString,
      url: z.string().url(),
    })),
    note: localizedString,
  }),
  reviews: z.array(guestReview).min(1),
}).superRefine((page, ctx) => {
  const ids = new Set<string>();
  for (const r of page.reviews) {
    if (ids.has(r.id)) ctx.addIssue({ code: "custom", message: `duplicate review id ${r.id}` });
    ids.add(r.id);
  }
  // A theme quote must be cut from its review, in both languages — otherwise
  // the band could put words in a guest's mouth that the wall does not show.
  for (const t of page.themes.items) {
    const r = page.reviews.find((x) => x.id === t.review);
    if (!r) { ctx.addIssue({ code: "custom", message: `theme points at unknown review ${t.review}` }); continue; }
    for (const l of ["en", "ru"] as const) {
      const body = (r.text[l]?.passages ?? []).join(" ");
      if (!body.includes(t.quote[l])) {
        ctx.addIssue({ code: "custom", message: `theme quote (${l}) is not in review ${t.review}` });
      }
    }
  }
});

const roomDetail = z.object({
  title: localizedString,
  description: localizedString,
  size: z.string(),
  bedrooms: z.number().optional(),
  bathrooms: z.number().optional(),
  image: z.string(),
  imageAlt: localizedString,
  images: z.array(roomSlide).optional(),
  href: z.string(),
  cta: localizedString.optional(),
  price: localizedString.optional(),
  keyFeatures: z.array(localizedString).optional(),
  amenities: z.array(localizedString),
  amenityGroups: z.array(z.object({ label: localizedString, items: z.array(localizedString) })).optional(),
  highlights: z.array(localizedString).optional(),
});

export const roomsPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  rooms: z.array(roomDetail),
  bookingCta: bookingCtaData,
});

const diningFeature = z.object({
  icon: z.string(),
  title: localizedString,
  description: localizedString,
});

export const diningPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  hours: z.string(),
  capacity: z.string(),
  features: z.array(diningFeature),
  menuHighlights: z.array(z.object({ title: localizedString, items: z.array(localizedString) })).optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  visitCta: visitCtaData,
  googleMapsUrl: z.string().optional(),
});

const spaTreatment = z.object({
  name: localizedString,
  description: localizedString,
  duration: z.string(),
  price: z.string(),
});

const spaProgram = z.object({
  name: localizedString,
  description: localizedString,
  duration: z.string(),
  price: z.string(),
});

const helpCta = z.object({
  heading: localizedString,
  text: localizedString,
  button: localizedString,
});

export const spaPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  hours: z.string(),
  capacityPerHour: z.number().optional(),
  discount: localizedString.optional(),
  note: localizedString,
  programs: z.array(spaProgram),
  ayurvedicTreatments: z.array(spaTreatment),
  balineseTreatments: z.array(spaTreatment),
  image: z.string(),
  imageAlt: z.string(),
  bookingCta: bookingCtaData,
  helpCta: helpCta.optional(),
});

const transferRoute = z.object({
  destination: localizedString,
  oneWay: z.string().nullable(),
  roundTrip: z.string().nullable(),
  maxPassengers: z.number().nullable().optional(),
  note: localizedString.optional(),
});

const localRoute = z.object({
  destination: localizedString,
  price: localizedString,
  type: localizedString.optional(),
  schedule: localizedString.optional(),
});

const transferFeature = z.object({
  title: localizedString,
  description: localizedString,
  icon: z.string().optional(),
});

export const transferPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  features: z.array(transferFeature),
  routes: z.array(transferRoute),
  localRoutes: z.array(localRoute),
  otherDestinations: z.array(localizedString).optional(),
  image: z.string(),
  imageAlt: z.string(),
  bookingCta: bookingCtaData,
});

const excursionItem = z.object({
  name: localizedString,
  description: localizedString,
  duration: localizedString.optional(),
  price: localizedString.optional(),
});

const excursionSection = z.object({
  title: localizedString,
  description: localizedString.optional(),
  items: z.array(excursionItem).optional(),
  highlights: z.array(excursionItem).optional(),
});

export const excursionsPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  intro: localizedString.optional(),
  sightseeing: excursionSection.optional(),
  waterActivities: excursionSection.optional(),
  trekking: excursionSection.optional(),
  cycling: excursionSection.optional(),
  organizedTours: excursionSection.optional(),
  bookingCta: bookingCtaData,
  helpCta: helpCta.optional(),
});

const diveSite = z.object({
  name: localizedString,
  description: localizedString,
  image: z.string().optional(),
});

const diveProgram = z.object({
  name: localizedString,
  description: localizedString,
  duration: z.string().optional(),
  price: z.string().optional(),
  level: localizedString,
});

export const divingPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  intro: localizedString.optional(),
  features: z.array(z.object({ title: localizedString, description: localizedString, icon: z.string().optional() })).optional(),
  programs: z.array(diveProgram),
  diveSites: z.array(diveSite),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  bookingCta: bookingCtaData,
  helpCta: helpCta.optional(),
});

const eventService = z.object({
  title: localizedString,
  description: localizedString,
  image: z.string(),
  imageAlt: localizedString,
  link: pageLink.optional(),
});

const eventVenue = z.object({
  description: localizedString,
  capacity: z.union([
    z.object({ min: z.number(), max: z.number() }),
    localizedString,
  ]),
});

export const eventsPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  venue: eventVenue.optional(),
  services: z.array(eventService),
  venueFeatures: z.array(localizedString).optional(),
  bookingCta: bookingCtaData,
});

const rentalVehicle = z.object({
  title: localizedString,
  description: localizedString,
  price: localizedString,
  image: z.string().optional(),
  imageAlt: localizedString.optional(),
});

export const carRentalPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  intro: localizedString.optional(),
  vehicles: z.array(rentalVehicle),
  terms: z.array(localizedString).optional(),
  bookingCta: bookingCtaData,
});

const aboutSection = z.object({
  title: localizedString,
  description: localizedString,
  image: z.string().optional(),
  imageAlt: localizedString.optional(),
});

const aboutStat = z.object({
  value: z.string(),
  label: localizedString,
});

export const aboutPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  intro: localizedString.optional(),
  stats: z.array(aboutStat).optional(),
  sections: z.array(aboutSection),
});

export const experiencesHubSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  categories: z.array(experienceCard),
});

// FAQ items are strict {en,ru} (not localizedString) — they feed FAQPage
// JSON-LD which emits both locales. See FaqItem in lib/types.ts.
const enRu = z.object({ en: z.string(), ru: z.string() });

export const faqPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString.optional(),
  items: z.array(z.object({ question: enRu, answer: enRu })),
});

export const locationPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  nearbyAttractions: z.array(z.object({
    name: localizedString,
    description: localizedString,
    distance: localizedString,
  })),
  gettingHere: z.array(z.object({
    from: localizedString,
    description: localizedString,
    duration: z.string().optional(),
    link: pageLink.optional(),
  })),
});

export const legalPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  lastUpdated: z.string(),
  sections: z.array(z.object({ title: localizedString, content: localizedString })),
});

export const weddingsPageSchema = z.object({
  label: localizedString,
  heading: localizedString,
  subtext: localizedString,
  packages: z.array(z.object({
    title: localizedString,
    description: localizedString,
    features: z.array(localizedString).optional(),
    image: z.string(),
    imageAlt: localizedString,
  })),
  bookingCta: bookingCtaData,
});

/* ─── Blog frontmatter (content/blog/<slug>.<locale>.md) ─── */
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use YYYY-MM-DD");
const blogLink = z.object({ label: z.string(), href: z.string().url() });

export const blogFrontmatterSchema = z.object({
  title: z.string().min(10),
  // Google shows roughly 50–60 characters; the brand counts towards that.
  metaTitle: z.string().min(20).max(75),
  description: z.string().min(70).max(170),
  excerpt: z.string().min(40).max(260),
  published: isoDate,
  updated: isoDate,
  factsChecked: isoDate.optional(),
  author: z.string().min(2),
  hero: z.object({
    src: z.string().regex(/^\/images\/.+\.webp$/, "hero must be a .webp under /images/"),
    alt: z.string().min(10),
    credit: z.string().min(3).optional(),
  }),
  // Link-preview image: a 1200×630 JPEG. WebP heroes are fine on the page but
  // not every messenger renders WebP in a link preview (WhatsApp is the risk).
  ogImage: z.string().regex(/^\/images\/.+\.jpe?g$/, "ogImage must be a .jpg under /images/").optional(),
  tags: z.array(z.string().regex(/^[a-z0-9-]+$/)).default([]),
  offer: z.string().regex(/^[a-z0-9-]+$/).optional(),
  keyFacts: z.object({
    heading: z.string(),
    items: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
    links: z.array(blogLink).default([]),
  }).optional(),
  // The event the post covers: its dates go large over the hero.
  event: z.object({
    start: isoDate,
    end: isoDate,
    place: z.string().min(2),
  }).optional(),
  distance: z.object({
    heading: z.string(),
    from: z.object({ name: z.string(), note: z.string().optional() }),
    to: z.object({ name: z.string(), note: z.string().optional() }),
    times: z.array(z.object({ mode: z.enum(["walk", "drive"]), label: z.string(), time: z.string() })).min(1),
    mapLink: blogLink.optional(),
  }).optional(),
  // `[[races]]`: numbers stay numbers, so the climbing bars are drawn to scale
  // and every figure is formatted for the post's locale.
  races: z.object({
    currency: z.string().min(1),
    items: z.array(z.object({
      km: z.number().positive(),
      name: z.string().min(2),
      day: z.string().min(2),
      start: z.string().regex(/^\d{2}:\d{2}$/, "use HH:MM"),
      climb: z.number().int().nonnegative(),
      cutoff: z.string().min(1),
      entry: z.object({ local: z.number().int().positive(), foreign: z.number().int().positive() }),
    }).strict()).min(1).max(6),
  }).strict().optional(),
  // `[[schedule]]`: one entry per day, in order.
  schedule: z.array(z.object({
    date: isoDate,
    items: z.array(z.object({
      time: z.string().min(4),
      what: z.string().min(3),
      key: z.boolean().default(false),
    }).strict()).min(1),
  }).strict()).min(1).optional(),
  cta: z.object({
    heading: z.string().min(5),
    subtext: z.string().min(20),
    button: z.string().min(3).max(32),
    floating: z.string().min(3).max(26, "the floating pill shares a phone-width row; keep it short"),
  }).optional(),
  faq: z.array(z.object({ q: z.string().min(5), a: z.string().min(10) })).default([]),
  draft: z.boolean().default(false),
}).strict();
