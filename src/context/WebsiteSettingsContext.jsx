import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_PROMOTION,
  DEFAULT_WEBSITE_SETTINGS,
} from "../data/websiteSettings.js";
import {
  getPublicPromotion,
  getPublicWebsiteSettings,
  removeSiteLogo,
  savePromotion,
  saveWebsiteSettings,
  uploadSiteLogo,
} from "../services/websiteSettingsService.js";

const WebsiteSettingsContext = createContext(null);
const fontFamilies = {
  Fraunces: '"Fraunces", Georgia, serif',
  Georgia: "Georgia, serif",
  Arial: "Arial, sans-serif",
  Inter: '"Inter", system-ui, sans-serif',
  "system-ui": "system-ui, sans-serif",
};

function applyTheme(theme) {
  const root = document.documentElement;
  root.style.setProperty("--color-bg", theme.background);
  root.style.setProperty("--color-surface", theme.surface);
  root.style.setProperty("--color-accent", theme.accent);
  root.style.setProperty("--color-accent-deep", theme.accentDeep);
  root.style.setProperty("--color-text", theme.text);
  root.style.setProperty("--color-heading", theme.heading);
  root.style.setProperty(
    "--font-display",
    fontFamilies[theme.displayFont] ?? fontFamilies.Fraunces
  );
  root.style.setProperty(
    "--font-body",
    fontFamilies[theme.bodyFont] ?? fontFamilies.Inter
  );
  root.style.setProperty(
    "--button-radius",
    theme.buttonRadius === "pill"
      ? "999px"
      : theme.buttonRadius === "square"
        ? "2px"
        : "10px"
  );
}

export function WebsiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_WEBSITE_SETTINGS);
  const [loadError, setLoadError] = useState("");
  const [promotion, setPromotion] = useState(DEFAULT_PROMOTION);
  const [promotionError, setPromotionError] = useState("");

  useEffect(() => {
    let active = true;
    getPublicWebsiteSettings()
      .then((value) => {
        if (active) setSettings(value);
      })
      .catch((error) => {
        if (active) setLoadError(error.message);
      });
    getPublicPromotion()
      .then((value) => {
        if (active) setPromotion(value);
      })
      .catch((error) => {
        if (active) setPromotionError(error.message);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  const save = useCallback(async (value) => {
    const savedSettings = await saveWebsiteSettings(value);
    setSettings(savedSettings);
    setLoadError("");
    return savedSettings;
  }, []);

  const saveLogo = useCallback(async (file) => {
    const result = await uploadSiteLogo(file, settings);
    setSettings(result.settings);
    setLoadError("");
    return result.warning;
  }, [settings]);

  const clearLogo = useCallback(async () => {
    const result = await removeSiteLogo(settings);
    setSettings(result.settings);
    setLoadError("");
    return result.warning;
  }, [settings]);

  const publishPromotion = useCallback(async (value) => {
    const savedPromotion = await savePromotion(value);
    setPromotion(savedPromotion);
    setPromotionError("");
    return savedPromotion;
  }, []);

  const value = useMemo(
    () => ({
      settings,
      loadError,
      save,
      saveLogo,
      clearLogo,
      promotion,
      promotionError,
      publishPromotion,
    }),
    [
      settings,
      loadError,
      save,
      saveLogo,
      clearLogo,
      promotion,
      promotionError,
      publishPromotion,
    ]
  );

  return (
    <WebsiteSettingsContext.Provider value={value}>
      {children}
    </WebsiteSettingsContext.Provider>
  );
}

export function useWebsiteSettings() {
  const context = useContext(WebsiteSettingsContext);
  if (!context) {
    throw new Error(
      "useWebsiteSettings must be used within WebsiteSettingsProvider"
    );
  }
  return context;
}
