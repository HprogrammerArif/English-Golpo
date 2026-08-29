import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import en from "@/locales/en.json";
import bn from "@/locales/bn.json";

const deviceLanguage = Localization.getLocales()[0]?.languageCode;

i18n.use(initReactI18next).init({
  compatibilityJSON: "v4",
  resources: {
    en: { translation: en },
    bn: { translation: bn },
  },
  lng: deviceLanguage === "bn" ? "bn" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
