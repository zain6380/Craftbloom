export const DEFAULT_WEBSITE_SETTINGS = {
  theme: {
    background: "#f5efe5",
    surface: "#fffcf7",
    accent: "#91615a",
    accentDeep: "#7c5049",
    text: "#2e2620",
    heading: "#2e2620",
    displayFont: "Fraunces",
    bodyFont: "Inter",
    buttonRadius: "pill",
  },
  brand: {
    name: "CraftBloom",
    tagline: "Light Up Your Life",
    shortDescription:
      "Premium handmade candles, hand-poured in small batches with thoughtfully blended scents.",
    location: "Rahim Yar Khan, Pakistan",
    email: "hello@craftbloom.pk",
    phone: "+92 300 123 4567",
    whatsapp: "+92 300 123 4567",
    shippingNote: "Free delivery across Pakistan on orders over Rs 5,000.",
    addressLine1: "Studio 04, Garden Town",
    addressLine2: "Rahim Yar Khan, Punjab 64200",
    hours: "Mon–Sat, 10:00 AM – 7:00 PM (PKT)",
    instagram: "https://www.instagram.com/craftbloom.pk",
    facebook: "https://www.facebook.com/craftbloom.pk",
    logoUrl: "",
    logoPath: "",
  },
  home: {
    heroEyebrow: "Hand-poured in Rahim Yar Khan, Pakistan",
    heroTitle: "Light Up",
    heroEmphasis: "Your Life",
    heroLead: "Handmade Scented Candles, Made With Love in Rahim Yar Khan.",
    heroPrimaryLabel: "Shop Collection",
    heroSecondaryLabel: "Explore Our Story",
    brandQuote: "We don't sell candles. We sell calm for your tired day.",
    brandText:
      "A candle can't fix a long day. But it can change the room you come home to — the light, the scent, the permission to slow down. That's what we make, one small batch at a time.",
    featuredEyebrow: "Featured candles",
    featuredTitle: "Small-batch scents to love.",
    featuredIntro:
      "Discover hand-poured fragrances made for quiet evenings and thoughtful gifts.",
    whyTitle: "Made the slow way, for a reason.",
    whyIntro:
      "Small-batch candles made slowly, with attention to the details that make an everyday space feel special.",
    storyTitle: "From a kitchen table to your evening ritual.",
    storyIntro:
      "CraftBloom began with one wax melter, a stack of amber jars and a stubborn belief: a candle should feel made, not manufactured.",
    reviewsTitle: "A little glow, well received.",
    reviewsIntro:
      "Real notes from the homes our candles have found — evenings slowed, rooms softened, gifts remembered.",
    instagramTitle: "Follow the glow.",
    instagramIntro:
      "Daily pours, studio corners and the occasional candle-lit evening.",
    ctaTitle: "Bring Warmth Into Your Space.",
    ctaIntro:
      "Find the scent that fits your evening — or let us help you choose. Every candle is poured, wrapped and sent with care from our studio.",
  },
  about: {
    heroTitle: "Small-batch candles, made for the moments that matter.",
    storyTitle: "A little more warmth in the everyday.",
    storyParagraph1:
      "CraftBloom began with a simple idea: a thoughtfully made candle can turn an ordinary evening into a moment to slow down. From our home, we pour each batch with care and create fragrances for quiet nights, thoughtful gifts and the everyday in between.",
    storyParagraph2:
      "Our collection is intentionally small, so every scent has room to make its own impression.",
    teamTitle: "Meet the CraftBloom team.",
    teamIntro: "A small team bringing our candle collection to life.",
    ctaTitle: "Bring a little CraftBloom home.",
  },
  contact: {
    heroEyebrow: "We’re here to help",
    heroTitle: "Let’s talk candles.",
    heroIntro:
      "Questions about a scent, an order or a gift? Send us a note and we’ll be happy to help.",
    infoTitle: "We’d love to hear from you.",
    formTitle: "Send us a message",
    formIntro: "Submitting opens a WhatsApp draft for you to send.",
  },
  footer: {
    newsletterTitle: "Join the bloom list",
    newsletterIntro:
      "Be first to hear about new pours, seasonal scents and studio stories.",
    paymentMethodsText: "Cash on Delivery, JazzCash, Easypaisa",
  },
  sections: {
    brandIntro: true,
    featuredProducts: true,
    whyChoose: true,
    storyPreview: true,
    customerReviews: true,
    instagram: true,
    finalCta: true,
  },
};

const textFields = {
  brand: Object.keys(DEFAULT_WEBSITE_SETTINGS.brand),
  home: Object.keys(DEFAULT_WEBSITE_SETTINGS.home),
  about: Object.keys(DEFAULT_WEBSITE_SETTINGS.about),
  contact: Object.keys(DEFAULT_WEBSITE_SETTINGS.contact),
  footer: Object.keys(DEFAULT_WEBSITE_SETTINGS.footer),
};
const validFonts = ["Fraunces", "Georgia", "Arial", "Inter", "system-ui"];
const validColor = /^#[\da-f]{6}$/i;

function cleanText(value, fallback, limit = 500) {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, limit)
    : fallback;
}

export function sanitizeWebsiteSettings(input) {
  const source = input && typeof input === "object" ? input : {};
  const result = structuredClone(DEFAULT_WEBSITE_SETTINGS);

  for (const [section, fields] of Object.entries(textFields)) {
    const values = source[section];
    if (!values || typeof values !== "object") continue;
    for (const field of fields) {
      result[section][field] = cleanText(
        values[field],
        result[section][field],
        field.toLowerCase().includes("intro") ||
          field.toLowerCase().includes("description") ||
          field.toLowerCase().includes("paragraph") ||
          field.toLowerCase().includes("text")
          ? 2000
          : 250
      );
    }
  }

  for (const field of ["instagram", "facebook"]) {
    try {
      const url = new URL(source.brand?.[field]);
      if (url.protocol === "https:") {
        result.brand[field] = url.toString();
      } else {
        result.brand[field] = DEFAULT_WEBSITE_SETTINGS.brand[field];
      }
    } catch {
      result.brand[field] = DEFAULT_WEBSITE_SETTINGS.brand[field];
    }
  }
  if (typeof source.brand?.email === "string") {
    const email = source.brand.email.trim();
    result.brand.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? email.slice(0, 250)
      : DEFAULT_WEBSITE_SETTINGS.brand.email;
  }
  if (typeof source.brand?.logoUrl === "string") {
    try {
      const url = new URL(source.brand.logoUrl);
      if (url.protocol === "https:") {
        result.brand.logoUrl = url.toString();
        result.brand.logoPath =
          typeof source.brand.logoPath === "string"
            ? source.brand.logoPath.slice(0, 300)
            : "";
      } else {
        result.brand.logoUrl = "";
        result.brand.logoPath = "";
      }
    } catch {
      result.brand.logoUrl = "";
      result.brand.logoPath = "";
    }
  }

  const theme = source.theme;
  if (theme && typeof theme === "object") {
    for (const field of [
      "background",
      "surface",
      "accent",
      "accentDeep",
      "text",
      "heading",
    ]) {
      if (typeof theme[field] === "string" && validColor.test(theme[field])) {
        result.theme[field] = theme[field];
      }
    }
    if (validFonts.includes(theme.displayFont)) {
      result.theme.displayFont = theme.displayFont;
    }
    if (validFonts.includes(theme.bodyFont)) {
      result.theme.bodyFont = theme.bodyFont;
    }
    if (["pill", "rounded", "square"].includes(theme.buttonRadius)) {
      result.theme.buttonRadius = theme.buttonRadius;
    }
  }

  const sections = source.sections;
  if (sections && typeof sections === "object") {
    for (const key of Object.keys(result.sections)) {
      if (typeof sections[key] === "boolean") {
        result.sections[key] = sections[key];
      }
    }
  }

  return result;
}

export const DEFAULT_PROMOTION = {
  message: "Free delivery across Pakistan on orders over Rs 5,000.",
  isActive: true,
};
