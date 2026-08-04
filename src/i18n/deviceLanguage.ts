import {NativeModules, Platform} from 'react-native';

/** Idiomas en los que existe el juego. El backend cae a 'es' si pide otro. */
export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'es';

/** "en-US" -> "en". Cualquier idioma que no tengamos cae al por defecto. */
function toSupported(locale: string | undefined | null): Language | null {
  const code = String(locale || '')
    .replace('_', '-')
    .split('-')[0]
    .toLowerCase();
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(code)
    ? (code as Language)
    : null;
}

/**
 * Idioma del dispositivo, leído en capas porque ninguna fuente está garantizada:
 * `Intl` depende de que Hermes se compile con soporte i18n, y los módulos
 * nativos cambian de forma entre plataformas. Si todo falla, español.
 */
function detect(): Language {
  // 1. Intl: lo más limpio y multiplataforma, cuando Hermes lo trae.
  try {
    const resolved = Intl?.DateTimeFormat?.().resolvedOptions?.().locale;
    const fromIntl = toSupported(resolved);
    if (fromIntl) return fromIntl;
  } catch {}

  // 2. Módulo nativo. En iOS el locale vive en NSUserDefaults (AppleLanguages
  //    es la lista ordenada de preferencias del usuario, AppleLocale el
  //    formato regional). En Android lo expone I18nManager.
  try {
    if (Platform.OS === 'ios') {
      const settings = NativeModules.SettingsManager?.getConstants?.().settings;
      const fromList = toSupported(settings?.AppleLanguages?.[0]);
      if (fromList) return fromList;
      const fromLocale = toSupported(settings?.AppleLocale);
      if (fromLocale) return fromLocale;
    } else {
      const i18n = NativeModules.I18nManager?.getConstants?.();
      const fromAndroid = toSupported(i18n?.localeIdentifier);
      if (fromAndroid) return fromAndroid;
    }
  } catch {}

  return DEFAULT_LANGUAGE;
}

/**
 * Se resuelve una sola vez al arrancar: el idioma del sistema no cambia a
 * mitad de sesión sin reiniciar la app, y así no repetimos el puente nativo
 * en cada petición.
 */
export const deviceLanguage: Language = detect();
