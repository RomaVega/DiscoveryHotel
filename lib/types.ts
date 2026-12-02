/* Single source of truth for all data shapes */

export type Locale = "en" | "ru";

export type LocalizedString = string | { en: string; ru: string };

export interface RoomSlide {
  src: string;
  alt: LocalizedString;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface HeroData {
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
  /** The location line under the stars: "Candidasa · East Bali". */
  subtitle: LocalizedString;
  /** What the hotel is, under the location: "Cottages & Villas". */
  tagline: LocalizedString;
  /** What is on site, the last line: "Bar · Restaurant · Ayurvedic Spa". */
  facilities: LocalizedString;
  image: string;
  imageMobile?: string;
  imagePoster?: string;
  imageAlt: string;
  video?: string;
  videoMobile?: string;
}

export interface WelcomeData {
  label: LocalizedString;
  heading: LocalizedString;
  description: LocalizedString;
  image: string;
  imageAlt: string;
}

export interface RoomCard {
  title: LocalizedString;
  description: LocalizedString;
  image: string;
  imageMobile?: string;
  imageAlt: string;
  images?: RoomSlide[];
  href: string;
  /** Booking-button label. Falls back to a generic "Book This Room" when unset. */
  cta?: LocalizedString;
  /** Lead-in nightly rate in rupiah, tax included as GuestPro shows it: "from Rp 1,059,000/night". */
  price?: LocalizedString;
}

export interface RoomsPreviewData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  rooms: RoomCard[];
}

export interface Amenity {
  icon: string;
  title: LocalizedString;
  description: LocalizedString;
  hideMobile?: boolean;
  hideDesktop?: boolean;
}

export interface AmenitiesData {
  label: LocalizedString;
  heading: LocalizedString;
  items: Amenity[];
}

export interface ExperienceCard {
  title: LocalizedString;
  description: LocalizedString;
  image: string;
  imageAlt: LocalizedString;
  href: string;
  external?: boolean;
  cta?: LocalizedString;
  /**
   * CSS `object-position` for the card image, e.g. `"right"` or `"70% 50%"`.
   * Defaults to centre. Set it when the subject sits off-centre: the tile is a
   * 4:5 portrait (ExperienceTile), so it shows only 45–60% of a landscape
   * source's width — 60% of a 4:3 photo, 45% of a 16:9 one.
   */
  imagePosition?: string;
  /**
   * How heavy the dark halo behind the tile's white title is. Defaults to
   * `"strong"`. Lighter suits a photo that is already dark behind the title
   * (the underwater shot); measure contrast before lightening a bright one.
   */
  titleShadow?: TitleShadow;
}

export type TitleShadow = "light" | "medium" | "strong";

export interface ExperiencesData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  items: ExperienceCard[];
}

export interface Offer {
  /** Stable handle a blog post's `offer:` frontmatter points at. Only offers a
      post references need one; the cards themselves never read it. */
  id?: string;
  title: LocalizedString;
  description: LocalizedString;
  price: LocalizedString;
  image: string;
  imageAlt: string;
  active: boolean;
  /** Short badge/tag shown over the image, e.g. "Save 20%", "For Couples". */
  badge?: LocalizedString;
  /** Bulleted "what's included" list. */
  inclusions?: LocalizedString[];
  /** Honest booking/stay condition or deadline, e.g. "Book 30+ days ahead". */
  validity?: LocalizedString;
  /** Fine print (min stay, blackout dates, cancellation). */
  terms?: LocalizedString;
  /** Promo code shown on the card and carried into the WhatsApp enquiry, so
      reception sees it whether or not the booking engine knows about it. */
  code?: string;
  /** A page that tells the rest of the story — the race guide behind a race
      offer. Shown on the card as a text link under the description. */
  link?: PageLink;
}

export interface OffersData {
  label: LocalizedString;
  heading: LocalizedString;
  /** Intro line for the standalone /offers page hero. Unused on the home page. */
  subtext?: LocalizedString;
  offers: Offer[];
}

export type GalleryCategory =
  | "villas-rooms"
  | "dining-bar"
  | "grounds-pool"
  | "beach-sea";

export interface GalleryImage {
  src: string;
  alt: string;
  /** Grouping for the gallery-page filter pills. Omit to show only under "All". */
  category?: GalleryCategory;
  /** Intrinsic pixel dimensions — lets the masonry reserve aspect-ratio space (no CLS). */
  width?: number;
  height?: number;
}

export interface GalleryPreviewData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext?: LocalizedString;
  images: GalleryImage[];
}

export interface BookingCtaData {
  heading: LocalizedString;
  subtext: LocalizedString;
  bookingUrl: string;
  fallbackCta: LocalizedString;
}

/** CTA whose destination is decided by the component (WhatsApp, maps) rather
    than carried in JSON — so no bookingUrl to fall out of sync with the label. */
export interface VisitCtaData {
  heading: LocalizedString;
  subtext: LocalizedString;
  button: LocalizedString;
}

export interface SocialLink {
  platform: string;
  url: string;
  icon: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface WhatsAppContact {
  label: string;
  number: string;
  greeting: string;
  locale: "ru" | "en" | "all";
}

export interface ContactData {
  hotelName: string;
  stars: number;
  address: string[];
  coordinates: Coordinates;
  whatsapp: string;
  whatsappGreeting: string;
  whatsappContacts: WhatsAppContact[];
  email: string;
  socials: SocialLink[];
  googleMapsUrl: string;
}

/**
 * A hotel rating as published by a third-party booking or review platform.
 * Displayed verbatim and linked back to the source so any visitor can check it —
 * these are the section's trust anchor, unlike the hand-picked review quotes.
 */
export interface RatingAggregate {
  platform: string;
  score: number;
  /** Platforms use different scales: Booking/Agoda are out of 10, Google/Tripadvisor out of 5. */
  scale: 5 | 10;
  count: number;
  url: string;
  /** ISO date the score was last checked against the platform. Surfaced in the UI
   *  so a stale figure is visible rather than quietly misleading. */
  verifiedOn: string;
}

export interface ReviewsData {
  aggregates: RatingAggregate[];
}

/**
 * One card of the home page's scrolling strip: a review from
 * content/guest-reviews.json, flattened to one locale on the server so the
 * client marquee receives only that language. The strip and /reviews share one
 * source, so the home page can only show reviews that are on the wall.
 */
export interface ResolvedReview {
  id: string;
  author: string;
  /** "Poland · Stayed July 2026", in the page's language. */
  meta: string;
  platformName: string;
  /** As the platform wrote it: "9.6", "10", "5". */
  score: string;
  scale: 5 | 10;
  /** The review's passages joined by " … ", so every cut stays visible. */
  text: string;
  /** "Translated from Russian" when the text is our translation, else null. */
  translatedFrom: string | null;
}

// ── /reviews ────────────────────────────────────────────────────────────────

export type ReviewPlatform = "google" | "booking" | "agoda" | "tripadvisor";

/** Languages a review on /reviews was written in. Site locales plus the ones guests actually used. */
export type ReviewLanguage = Locale | "de";

export type TravellerType = "family" | "family-young-children" | "couple" | "group" | "solo";

export type ReviewRoom = "deluxe-cottage" | "two-bedroom-villa" | "three-bedroom-villa";

/**
 * One language's version of a review. Passages are word-for-word excerpts and
 * render joined by " … ", so a cut is always visible. Only the version in the
 * review's own `language` is the guest's words; the others are our translations.
 */
export interface GuestReviewText {
  title?: string;
  passages: string[];
  /** Booking.com keeps what a guest disliked in its own field. */
  disliked?: string[];
}

/**
 * A real review, copied by hand from a public listing for /reviews.
 * Never edited, summarised or merged: the guest's words, cut only at a
 * sentence end, typos included. See content/guest-reviews.json `about`.
 */
export interface GuestReview {
  id: string;
  platform: ReviewPlatform;
  /** As the platform shows it, shortened to first name + initial for Google. */
  author: string;
  /** English country name; translated through `guestReviews.countries` in the locales. */
  country?: string;
  travellerType?: TravellerType;
  room?: ReviewRoom;
  /**
   * YYYY-MM month of stay (Booking.com, Agoda), or the YYYY a Google review
   * was certainly written in. Absent when the platform gives no reliable date —
   * Google shows only "a year ago", which can mean either of two years.
   */
  date?: string;
  dateKind?: "stay" | "review";
  score: number;
  scale: 5 | 10;
  language: ReviewLanguage;
  /** Keyed by language: `text[language]` is the original, en and ru must both exist. */
  text: Partial<Record<ReviewLanguage, GuestReviewText>>;
  reply?: {
    language: ReviewLanguage;
    text: Partial<Record<ReviewLanguage, string[]>>;
  };
  /** YYYY-MM-DD the excerpt was copied and checked against the live listing. */
  copiedOn: string;
}

/** A short quote for the "What guests mention most" band, cut from one review. */
export interface ReviewTheme {
  title: LocalizedString;
  review: string;
  /** Must be a substring of that review's text in the same language — a test checks it. */
  quote: { en: string; ru: string };
}

export interface GuestReviewsPageData {
  heading: LocalizedString;
  subtext: LocalizedString;
  heroAlt: LocalizedString;
  themes: {
    label: LocalizedString;
    heading: LocalizedString;
    subtext: LocalizedString;
    items: ReviewTheme[];
  };
  wall: {
    label: LocalizedString;
    heading: LocalizedString;
    subtext: LocalizedString;
    note: LocalizedString;
  };
  invite: {
    heading: LocalizedString;
    subtext: LocalizedString;
    links: { platform: ReviewPlatform; label: LocalizedString; url: string }[];
    note: LocalizedString;
  };
  reviews: GuestReview[];
}

/** A GuestReview flattened for one page locale — what the review wall renders. */
export interface ResolvedGuestReview {
  id: string;
  platform: ReviewPlatform;
  platformName: string;
  sourceUrl: string;
  author: string;
  /** "Poland · Family · Three-Bedroom Villa" in the page's language. */
  meta: string;
  /** "Stayed July 2026" / "Reviewed in 2026", or null. */
  dateLabel: string | null;
  score: string;
  scale: 5 | 10;
  title?: string;
  passages: string[];
  disliked?: string[];
  /** Set when the text shown is our translation: the original, its language and the label. */
  translation: { label: string; language: ReviewLanguage; original: GuestReviewText } | null;
  /** The hotel's public reply; `translatedFrom` is set when we translated it. */
  reply?: { passages: string[]; translatedFrom: string | null };
}

export interface HomePageData {
  hero: HeroData;
  welcome: WelcomeData;
  roomsPreview: RoomsPreviewData;
  amenities: AmenitiesData;
  experiences: ExperiencesData;
  offers: OffersData;
  galleryPreview: GalleryPreviewData;
  bookingCta: BookingCtaData;
}

/* ─── Rooms Page ─── */
export interface RoomDetail {
  title: LocalizedString;
  description: LocalizedString;
  size: string;
  bedrooms?: number;
  bathrooms?: number;
  image: string;
  imageAlt: LocalizedString;
  images?: RoomSlide[];
  href: string;
  /** Booking-button label. Falls back to a generic "Book This Room" when unset. */
  cta?: LocalizedString;
  /** Lead-in nightly rate in rupiah, tax included as GuestPro shows it: "from Rp 1,059,000/night". */
  price?: LocalizedString;
  keyFeatures?: LocalizedString[];
  amenities: LocalizedString[];
  amenityGroups?: { label: LocalizedString; items: LocalizedString[] }[];
  highlights?: LocalizedString[];
}

export interface RoomsPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  rooms: RoomDetail[];
  bookingCta: BookingCtaData;
}

/* ─── Dining Page ─── */
export interface DiningFeature {
  icon: string;
  title: LocalizedString;
  description: LocalizedString;
}

export interface DiningPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  hours: string;
  capacity: string;
  features: DiningFeature[];
  menuHighlights?: {
    title: LocalizedString;
    items: LocalizedString[];
  }[];
  image?: string;
  imageAlt?: string;
  visitCta: VisitCtaData;
  /** The restaurant's own Google Maps place — a separate listing from the hotel's
      (contact.googleMapsUrl), which is where this falls back to when unset. */
  googleMapsUrl?: string;
}

/* ─── Spa Page ─── */
export interface SpaTreatment {
  name: LocalizedString;
  description: LocalizedString;
  duration: string;
  price: string;
}

export interface SpaProgram {
  name: LocalizedString;
  description: LocalizedString;
  duration: string;
  price: string;
  /** Short action label for the booking button, e.g. "Book Rejuvenation". Falls back to the shared treatment label. */
  bookLabel?: LocalizedString;
}

export interface SpaPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  hours: string;
  capacityPerHour?: number;
  discount?: LocalizedString;
  note: LocalizedString;
  programs: SpaProgram[];
  ayurvedicTreatments: SpaTreatment[];
  balineseTreatments: SpaTreatment[];
  image: string;
  imageAlt: string;
  bookingCta: BookingCtaData;
  /** "Not sure which treatment?" consultative CTA at the bottom. */
  helpCta?: HelpCta;
}

/* ─── Transfer Page ─── */
export interface TransferRoute {
  destination: LocalizedString;
  oneWay: string | null;
  roundTrip: string | null;
  maxPassengers?: number | null;
  note?: LocalizedString;
}

export interface LocalRoute {
  destination: LocalizedString;
  /** A rupiah figure ("IDR 310,000") or words ("Free for guests"). */
  price: LocalizedString;
  type?: LocalizedString;
  /** Departure times, shown under the destination — the free beach shuttle. */
  schedule?: LocalizedString;
}

export interface TransferFeature {
  title: LocalizedString;
  description: LocalizedString;
  icon?: string;
}

export interface TransferPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  features: TransferFeature[];
  routes: TransferRoute[];
  localRoutes: LocalRoute[];
  otherDestinations?: LocalizedString[];
  image: string;
  imageAlt: string;
  bookingCta: BookingCtaData;
}

/* ─── Excursions Page ─── */
export interface ExcursionItem {
  name: LocalizedString;
  description: LocalizedString;
  duration?: LocalizedString;
  price?: LocalizedString;
}

export interface ExcursionSection {
  title: LocalizedString;
  description?: LocalizedString;
  items?: ExcursionItem[];
  highlights?: ExcursionItem[];
}

export interface HelpCta {
  heading: LocalizedString;
  text: LocalizedString;
  button: LocalizedString;
}

export interface ExcursionsPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  /** Poetic lead-in shown between the hero and the tour list. */
  intro?: LocalizedString;
  sightseeing?: ExcursionSection;
  waterActivities?: ExcursionSection;
  trekking?: ExcursionSection;
  cycling?: ExcursionSection;
  organizedTours?: ExcursionSection;
  bookingCta: BookingCtaData;
  /** "Not sure what to pick?" consultative CTA at the bottom. */
  helpCta?: HelpCta;
}

/* ─── Diving Page ─── */
export interface DiveSite {
  name: LocalizedString;
  description: LocalizedString;
  image?: string;
}

export interface DiveProgram {
  name: LocalizedString;
  description: LocalizedString;
  duration?: string;
  price?: string;
  level: LocalizedString;
}

export interface DivingPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  /** Poetic lead-in shown between the hero and the dive programs. */
  intro?: LocalizedString;
  features?: { title: LocalizedString; description: LocalizedString; icon?: string }[];
  programs: DiveProgram[];
  diveSites: DiveSite[];
  image?: string;
  imageAlt?: string;
  bookingCta: BookingCtaData;
  helpCta?: HelpCta;
}

/** A text link from one page's content to another page of the site (locale-agnostic href, as LocalizedLink takes). */
export interface PageLink {
  href: string;
  label: LocalizedString;
}

/* ─── Events Page ─── */
export interface EventService {
  title: LocalizedString;
  description: LocalizedString;
  image: string;
  imageAlt: LocalizedString;
  link?: PageLink;
}

export interface EventVenue {
  description: LocalizedString;
  capacity: { min: number; max: number } | LocalizedString;
}

export interface EventsPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  venue?: EventVenue;
  services: EventService[];
  venueFeatures?: LocalizedString[];
  bookingCta: BookingCtaData;
}

/* ─── Car Rental Page ─── */
export interface RentalVehicle {
  title: LocalizedString;
  description: LocalizedString;
  price: LocalizedString;
  image?: string;
  imageAlt?: LocalizedString;
}

export interface CarRentalPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  /** Motivational lead-in shown between the hero and the vehicle list. */
  intro?: LocalizedString;
  vehicles: RentalVehicle[];
  terms?: LocalizedString[];
  bookingCta: BookingCtaData;
}

/* ─── About Page ─── */
export interface AboutSection {
  title: LocalizedString;
  description: LocalizedString;
  image?: string;
  imageAlt?: LocalizedString;
}

export interface AboutStat {
  value: string;
  label: LocalizedString;
}

export interface AboutPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  intro?: LocalizedString;
  stats?: AboutStat[];
  sections: AboutSection[];
}

/* ─── Location Page ─── */
export interface NearbyAttraction {
  name: LocalizedString;
  description: LocalizedString;
  distance: LocalizedString;
}

export interface GettingHere {
  from: LocalizedString;
  description: LocalizedString;
  duration?: string;
  link?: PageLink;
}

export interface LocationPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  nearbyAttractions: NearbyAttraction[];
  gettingHere: GettingHere[];
}

/* ─── Weddings Page ─── */
export interface WeddingPackage {
  title: LocalizedString;
  description: LocalizedString;
  features?: LocalizedString[];
  image: string;
  imageAlt: LocalizedString;
}

export interface WeddingsPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  packages: WeddingPackage[];
  bookingCta: BookingCtaData;
}

/* ─── FAQ Page ─── */
// Strict {en,ru} (not LocalizedString): FAQ entries feed the FAQPage JSON-LD,
// which must emit both locales, so single-language strings are not allowed.
export interface FaqItem {
  question: { en: string; ru: string };
  answer: { en: string; ru: string };
}

export interface FaqPageData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext?: LocalizedString;
  items: FaqItem[];
}

/* ─── Legal Pages ─── */
export interface LegalSection {
  title: LocalizedString;
  content: LocalizedString;
}

export interface LegalPageData {
  label: LocalizedString;
  heading: LocalizedString;
  lastUpdated: string;
  sections: LegalSection[];
}

/* ─── Experiences Hub Page ─── */
export interface ExperiencesHubData {
  label: LocalizedString;
  heading: LocalizedString;
  subtext: LocalizedString;
  categories: ExperienceCard[];
}

/* ─── Blog ─── */
/**
 * One post in one language. Posts are Markdown files in `content/blog/`, named
 * `<slug>.<locale>.md`; everything here except `slug`, `locale`, `hasTwin`,
 * `readingMinutes` and the hero's pixel size comes from the YAML frontmatter
 * (see `blogFrontmatterSchema` in lib/validation.ts). Plain strings, not
 * `LocalizedString` — each file is already one language.
 */
export interface BlogImage {
  src: string;
  alt: string;
  /** Shown under the hero, e.g. "Courtesy of Bali Coast Trail" for a photo the hotel did not take. */
  credit?: string;
  /** Intrinsic size, read from the file at build — reserves space, no CLS. */
  width: number;
  height: number;
}

export interface BlogLink {
  label: string;
  href: string;
}

export interface BlogKeyFacts {
  heading: string;
  items: { label: string; value: string }[];
  links: BlogLink[];
}

/**
 * The post's own call to action, used while its offer is live: the band at the
 * foot of the page and the floating mobile button both open that offer's
 * WhatsApp enquiry instead of the generic "Book Stay" → booking engine.
 */
export interface BlogCta {
  heading: string;
  subtext: string;
  /** The band's button. */
  button: string;
  /** The floating mobile pill — short, it shares a 360px row with the WhatsApp mark. */
  floating: string;
}

/** "How far is it" card, placed in the prose by `[[distance]]`. */
export interface BlogDistance {
  heading: string;
  from: { name: string; note?: string };
  to: { name: string; note?: string };
  times: { mode: "walk" | "drive"; label: string; time: string }[];
  mapLink?: BlogLink;
}

export interface BlogFaqItem {
  q: string;
  a: string;
}

/** The event a post is about. Drives the date shown large over the hero. */
export interface BlogEvent {
  /** ISO dates, YYYY-MM-DD; a one-day event has `start === end`. */
  start: string;
  end: string;
  /** Where it happens, as readers would say it: "Candidasa, East Bali". */
  place: string;
}

/** One distance in the `[[races]]` block. */
export interface BlogRace {
  km: number;
  /** A few words on its character: "Coastline ultra". */
  name: string;
  /** Race day as readers see it: "Sat 12 Dec". */
  day: string;
  /** Start time, HH:MM. */
  start: string;
  /** Metres of ascent. Drawn to scale, so only a published figure goes here. */
  climb: number;
  cutoff: string;
  entry: { local: number; foreign: number };
}

/** The distances of a race weekend, placed in the prose by `[[races]]`. */
export interface BlogRaces {
  /** Currency word for the entry fees, in the post's language: "IDR", "рупий". */
  currency: string;
  items: BlogRace[];
}

/** One day of an event, for the `[[schedule]]` timeline. */
export interface BlogScheduleDay {
  /** ISO date; the weekday and month are formatted from it. */
  date: string;
  items: { time: string; what: string; /** A race start or similar: set in bold. */ key: boolean }[];
}

export interface BlogPostMeta {
  slug: string;
  locale: Locale;
  /** The page's <h1>. */
  title: string;
  /** The <title> tag — complete, with the brand placed once (check-titles.js). */
  metaTitle: string;
  description: string;
  /** One or two sentences for the card on /blog. */
  excerpt: string;
  /** ISO dates, YYYY-MM-DD. */
  published: string;
  updated: string;
  /** When the post's third-party facts (an event's dates, prices) were last
      read off their source. Shown to readers; only move it after re-reading. */
  factsChecked?: string;
  author: string;
  hero: BlogImage;
  /** 1200×630 JPEG for link previews; the hero is used when absent. */
  ogImage?: string;
  tags: string[];
  /** `id` of an entry in the home page offers; its CTA shows while active. */
  offer?: string;
  keyFacts?: BlogKeyFacts;
  event?: BlogEvent;
  distance?: BlogDistance;
  races?: BlogRaces;
  schedule?: BlogScheduleDay[];
  cta?: BlogCta;
  faq: BlogFaqItem[];
  readingMinutes: number;
  /** True when the same slug exists in the other locale — gates hreflang. */
  hasTwin: boolean;
  /** Built on deploy previews and locally, left out of production entirely. */
  draft: boolean;
}

export interface BlogPost extends BlogPostMeta {
  /** Markdown body, rendered by components/sections/ArticleBody. */
  body: string;
}
