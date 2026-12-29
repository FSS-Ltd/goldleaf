// Single source of business facts. Change values here, not in components.
export const site = {
  name: "Goldleaf Learning",
  service: "Goldleaf Tutoring",
  tutor: {
    name: "Deborah Ntagengwa",
    firstName: "Deborah",
    initials: "DN",
    // Client wording, website overview of 28 December 2026, section 7. A photo is still needed.
    bio: "Deborah is a qualified teacher with a law degree and a Master’s. She has taught at a grammar school and runs a learning centre for children aged 5 to 18. She has also home-educated her own children since they were 1, and taught them to read and write.",
  },
  area: { town: "Ashford", county: "Kent", region: "GB" },
  // Enquiries go here, and the address is shown as the fallback contact. Override with NEXT_PUBLIC_CONTACT_EMAIL.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "admin@goldleaf.education",
  /** Used on the Terms and privacy notice. */
  legal: {
    name: "Goldleaf Learning Ltd",
    address: "51 Hurst Road, Ashford, Kent, TN24 9RS",
    // TODO(client): needed before the forms open. Shows on the Terms once it is filled in.
    companyNumber: null as string | null,
    updated: "29 December 2026",
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  instagram: { handle: "@goldleaf.learning", url: "https://www.instagram.com/goldleaf.learning/" },
  // standardSessionFee to founding: Early Years tutoring, ages 2 to 4 only.
  earlyYearsStartLabel: "4 January 2027",
  standardSessionFee: 60,
  sessionMinutes: 105,
  sessionStartTime: "13:00",
  /** Shown to parents until this day has passed. From the client's registration form. */
  familyFormsDue: "2027-01-01",
  maxGroupSize: 4,
  founding: {
    sessionFee: 50,
    sessionFeeAfter: 56,
    endsLabel: "Easter 2027",
  },
  // Primary tutoring, ages 5 to 11. One to one only, no founding rate and no discounts.
  // Subjects, venue, days, times and start date are unconfirmed: see docs/launch-checklist.md.
  primary: { hourlyFee: 38, recommendedSessions: 3 },
  // Trust lines render only when true. Flip each one once the client has it in place.
  trust: {
    dbsEnhanced: false,
    insured: false,
    safeguardingPolicy: false,
  },
} as const;

export const areaLabel = `${site.area.town}, ${site.area.county}`;

const [startHour, startMinute] = site.sessionStartTime.split(":").map(Number);
const startMinutes = startHour * 60 + startMinute;
function timeLabel(minutes: number): string {
  const hour = Math.floor(minutes / 60) % 24;
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, "0")}${hour < 12 ? "am" : "pm"}`;
}
export const sessionStartLabel = timeLabel(startMinutes);
export const sessionEndLabel = timeLabel(startMinutes + site.sessionMinutes);
export const sessionTimeLabel = `${sessionStartLabel} to ${sessionEndLabel}`;
