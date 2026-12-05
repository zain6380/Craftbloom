export const business = {
  name: "CraftBloom",
  tagline: "Light Up Your Life",
  shortDescription:
    "Premium handmade candles, hand-poured in small batches with thoughtfully blended scents.",
  location: "Rahim Yar Khan, Pakistan",
  email: "hello@craftbloom.pk",
  phone: "+92 300 123 4567",
  whatsapp: "+92 300 123 4567",
  currency: "PKR",
  currencySymbol: "Rs",
  address: {
    line1: "Studio 04, Garden Town",
    line2: "Rahim Yar Khan, Punjab 64200",
    country: "Pakistan",
  },
  hours: "Mon–Sat, 10:00 AM – 7:00 PM (PKT)",
  social: {
    instagram: "https://www.instagram.com/craftbloom.pk",
    facebook: "https://www.facebook.com/craftbloom.pk",
    tiktok: "https://www.tiktok.com/@craftbloom.pk",
    pinterest: "https://www.pinterest.com/craftbloompk",
  },
  payments: ["Cash on Delivery", "JazzCash", "Easypaisa"],
  shipping: {
    freeThreshold: 5000,
    flatRate: 350,
    note: "Free delivery across Pakistan on orders over Rs 5,000.",
  },
  announcement: "Free delivery across Pakistan on orders over Rs 5,000",
};

export const navLinks = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export const formatPrice = (value) =>
  `${business.currencySymbol} ${Number(value).toLocaleString("en-PK")}`;
