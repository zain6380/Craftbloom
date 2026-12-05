export const products = [
  {
    id: 1,
    slug: "lavender-dream",
    name: "Lavender Dream",
    price: 499,
    description: "Soft lavender fragrance for peaceful evenings.",
    image: "/images/featured-rose.jpg",
    imageAlt: "Lavender Dream handmade candle",
    art: { jar: "#cfc4cb", wax: "#efe8ec", label: "#86707a", accent: "#b3a0b0" },
  },
  {
    id: 2,
    slug: "vanilla-bliss",
    name: "Vanilla Bliss",
    price: 449,
    description: "Sweet and warm vanilla fragrance for cozy moments.",
    image: "/images/featured-velvet.jpg",
    imageAlt: "Vanilla Bliss handmade candle",
    art: { jar: "#ddcbb0", wax: "#f3e7d1", label: "#8a6a4a", accent: "#c3a377" },
  },
  {
    id: 3,
    slug: "rose-garden",
    name: "Rose Garden",
    price: 549,
    description: "Beautiful rose fragrance for special occasions.",
    image: "/images/insta-4.jpg",
    imageAlt: "Rose Garden handmade candle",
    art: { jar: "#e0c4bf", wax: "#f4e3df", label: "#a9746d", accent: "#c79a94" },
  },
];

export const getProductBySlug = (slug) =>
  products.find((product) => product.slug === slug);

export const getRelatedProducts = (product, limit = 2) =>
  products.filter((candidate) => candidate.id !== product.id).slice(0, limit);

export const featuredProducts = products;
