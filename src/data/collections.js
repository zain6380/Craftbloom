export const collections = [
  {
    slug: "all",
    name: "All Candles",
    description: "Every hand-poured scent in the CraftBloom collection.",
  },
  {
    slug: "signature",
    name: "Signature Blends",
    description: "Warm, layered scents that define the CraftBloom house style.",
  },
  {
    slug: "floral",
    name: "Floral & Romantic",
    description: "Soft petals, powdery finishes and intimate evening moods.",
  },
  {
    slug: "woody",
    name: "Woody & Earthy",
    description: "Grounding woods and resinous warmth for slow, quiet hours.",
  },
  {
    slug: "fresh",
    name: "Fresh & Citrus",
    description: "Bright, clean blends that lift a room and clear the air.",
  },
  {
    slug: "gift",
    name: "Gift Sets",
    description: "Curated boxes, ready to give and beautifully wrapped.",
  },
];

export const getCollection = (slug) =>
  collections.find((collection) => collection.slug === slug);
