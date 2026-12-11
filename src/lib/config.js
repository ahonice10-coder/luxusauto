export const SITE = {
  name: "LuxusAuto",
  email: "contact@luxus-auto.fr",
  phone: "+33 6 30 52 84 90",
  address: "18 Avenue des Champs, Paris",
  url: import.meta.env.VITE_SITE_URL || "https://luxus-auto.fr",
};

export const WHATSAPP_NUMBER = "33630528490";

export const MEDIA_LIMITS = {
  imageBytes: 5 * 1024 * 1024,
  videoBytes: 50 * 1024 * 1024,
  videoBytesLocal: 4 * 1024 * 1024,
};

export const DEPOSIT_RATE = 0.05;
export const HOLIDAY_THEME_ENABLED = true;

export function whatsappUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function formatPrice(value, locale = "fr-FR") {
  return `${Number(value || 0).toLocaleString(locale)} €`;
}

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
export const IS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
