// Products that are not on sale yet. Source: website overview, 28 December 2026, sections 5 and 6.
// Prices and launch details are unconfirmed (section 9), so none are stated here.
export const productIds = ["explorers", "curriculum", "readers"] as const;
export type ProductId = (typeof productIds)[number];

export type Product = { name: string; status: string; href: string; button: string; summary: string };

export const products: Record<ProductId, Product> = {
  explorers: {
    name: "Goldleaf Explorers",
    status: "Coming January 2027",
    href: "/home-education/explorers",
    button: "Join the waiting list",
    summary: "Monthly enrichment packs for home-educating families, ages 2 to 11.",
  },
  curriculum: {
    name: "Goldleaf Curriculum",
    status: "Coming soon",
    href: "/home-education/curriculum",
    button: "Tell me when it is ready",
    summary: "A home learning programme with separate levels for ages 2, 3 and 4.",
  },
  readers: {
    name: "Goldleaf Readers",
    status: "Coming soon",
    href: "/books",
    button: "Tell me when they are ready",
    summary: "Decodable phonics readers in box sets, with interactive little readers for age 2.",
  },
};

export const explorers = {
  intro:
    "A new place to explore every month. Goldleaf Explorers gives your family a ready-made plan, with things to make, cook, read, investigate and visit together.",
  editions: [
    { name: "Little Explorers", ages: "Ages 2 to 4" },
    { name: "Explorers", ages: "Ages 5 to 8" },
    { name: "Family Explorers", ages: "Mixed ages, 2 to 11" },
  ],
  pack: ["Wall poster", "Parent guide", "Weekly plans", "Printables", "Book list"],
  covers: ["Places", "Animals", "Science", "Food", "Baking", "Making", "Stories", "Weekly outings"],
  year: [
    { month: "January", place: "Antarctica" },
    { month: "February", place: "China" },
    { month: "March", place: "Canada" },
    { month: "April", place: "The Netherlands" },
    { month: "May", place: "Egypt" },
    { month: "June", place: "Peru" },
    { month: "July", place: "Australia" },
    { month: "August", place: "Kenya" },
    { month: "September", place: "Ghana" },
    { month: "October", place: "Japan" },
    { month: "November", place: "India" },
    { month: "December", place: "Finland (Lapland)" },
  ],
} as const;
