import {
  DEFAULT_PROMOTION,
  DEFAULT_WEBSITE_SETTINGS,
  sanitizeWebsiteSettings,
} from "../data/websiteSettings.js";
const hasSupabaseValues = Boolean(
  import.meta.env.VITE_SUPABASE_URL?.trim() ||
    import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
);

async function getConfiguredSupabase() {
  if (!hasSupabaseValues) {
    return { client: null, configurationError: null };
  }
  const { supabase, supabaseConfigurationError } = await import("./supabase.js");
  return {
    client: supabase,
    configurationError: supabaseConfigurationError,
  };
}

async function requireSupabase() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client) {
    throw new Error(
      configurationError ??
        "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
    );
  }
  return client;
}

export async function getPublicWebsiteSettings() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client && !configurationError) {
    return DEFAULT_WEBSITE_SETTINGS;
  }
  if (!client) throw new Error(configurationError);

  const { data, error } = await client
    .from("site_settings")
    .select("value")
    .eq("key", "public")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Public website settings have not been seeded yet.");
  return sanitizeWebsiteSettings(data.value);
}

export async function getPublicPromotion() {
  const { client, configurationError } = await getConfiguredSupabase();
  if (!client && !configurationError) return DEFAULT_PROMOTION;
  if (!client) throw new Error(configurationError);
  const { data, error } = await client
    .from("site_promotions")
    .select("message, is_active")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return DEFAULT_PROMOTION;
  return {
    message:
      typeof data.message === "string" && data.message.trim()
        ? data.message.trim().slice(0, 300)
        : DEFAULT_PROMOTION.message,
    isActive: Boolean(data.is_active),
  };
}

export async function savePromotion(value) {
  const client = await requireSupabase();
  const message =
    typeof value.message === "string" ? value.message.trim().slice(0, 300) : "";
  if (!message) throw new Error("Enter a promotion message before saving.");

  const { data, error } = await client
    .from("site_promotions")
    .upsert(
      { id: 1, message, is_active: Boolean(value.isActive) },
      { onConflict: "id" }
    )
    .select("message, is_active")
    .single();

  if (error) throw error;
  return { message: data.message, isActive: Boolean(data.is_active) };
}

export async function saveWebsiteSettings(value) {
  const client = await requireSupabase();
  const sanitized = sanitizeWebsiteSettings(value);
  const { data, error } = await client
    .from("site_settings")
    .upsert({ key: "public", value: sanitized }, { onConflict: "key" })
    .select("value")
    .single();

  if (error) throw error;
  return sanitizeWebsiteSettings(data.value);
}

async function removeSiteImage(client, path) {
  if (!path) return null;
  const { error } = await client.storage.from("site-images").remove([path]);
  return error;
}

export async function uploadSiteLogo(file, currentSettings) {
  const client = await requireSupabase();
  const extensionByType = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const extension = extensionByType[file.type];
  if (!extension) throw new Error("Choose a JPG, PNG, or WebP logo.");
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Logo must be 5 MB or smaller.");
  }

  const path = `brand/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await client.storage
    .from("site-images")
    .upload(path, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) throw uploadError;

  const { data } = client.storage.from("site-images").getPublicUrl(path);
  let settings;
  try {
    settings = await saveWebsiteSettings({
      ...currentSettings,
      brand: {
        ...currentSettings.brand,
        logoUrl: data.publicUrl,
        logoPath: path,
      },
    });
  } catch (error) {
    const cleanupError = await removeSiteImage(client, path);
    if (cleanupError) {
      throw new Error(
        `${error.message} The uploaded logo could not be removed: ${cleanupError.message}`
      );
    }
    throw error;
  }

  const cleanupError = await removeSiteImage(
    client,
    currentSettings.brand.logoPath
  );
  return {
    settings,
    warning: cleanupError
      ? `Logo updated, but the previous file could not be removed: ${cleanupError.message}`
      : null,
  };
}

export async function removeSiteLogo(currentSettings) {
  const client = await requireSupabase();
  const settings = await saveWebsiteSettings({
    ...currentSettings,
    brand: { ...currentSettings.brand, logoUrl: "", logoPath: "" },
  });
  const cleanupError = await removeSiteImage(
    client,
    currentSettings.brand.logoPath
  );
  return {
    settings,
    warning: cleanupError
      ? `Logo removed from the website, but its stored file could not be deleted: ${cleanupError.message}`
      : null,
  };
}
