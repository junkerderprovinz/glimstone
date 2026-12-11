// The language list of an app's Look page. Every app speaks the same
// languages as GlimStone's own words, so the names and flags live here once
// and an app that ships fewer passes the ones it has.

export interface LanguageOption {
  /** The language code the app's dictionaries are keyed on. */
  value: string;
  /** The language's name in its own words, which somebody who cannot read the screen still recognises. */
  label: string;
  /** The flag beside the name, a country code or a subdivision of one such as `es-ct`. */
  flag: string;
}

export const LANGUAGES: readonly LanguageOption[] = [
  { value: 'en', label: 'English', flag: 'gb' },
  { value: 'de', label: 'Deutsch', flag: 'de' },
  { value: 'fr', label: 'Français', flag: 'fr' },
  { value: 'es', label: 'Español', flag: 'es' },
  { value: 'it', label: 'Italiano', flag: 'it' },
  { value: 'pt', label: 'Português', flag: 'pt' },
  { value: 'nl', label: 'Nederlands', flag: 'nl' },
  { value: 'pl', label: 'Polski', flag: 'pl' },
  { value: 'ru', label: 'Русский', flag: 'ru' },
  { value: 'uk', label: 'Українська', flag: 'ua' },
  { value: 'cs', label: 'Čeština', flag: 'cz' },
  { value: 'sv', label: 'Svenska', flag: 'se' },
  { value: 'da', label: 'Dansk', flag: 'dk' },
  { value: 'fi', label: 'Suomi', flag: 'fi' },
  { value: 'no', label: 'Norsk', flag: 'no' },
  { value: 'tr', label: 'Türkçe', flag: 'tr' },
  { value: 'el', label: 'Ελληνικά', flag: 'gr' },
  { value: 'hu', label: 'Magyar', flag: 'hu' },
  { value: 'ro', label: 'Română', flag: 'ro' },
  { value: 'ja', label: '日本語', flag: 'jp' },
  { value: 'ko', label: '한국어', flag: 'kr' },
  { value: 'zh', label: '中文', flag: 'cn' },
  { value: 'ar', label: 'العربية', flag: 'sa' },
  { value: 'he', label: 'עברית', flag: 'il' },
  { value: 'th', label: 'ไทย', flag: 'th' },
  { value: 'vi', label: 'Tiếng Việt', flag: 'vn' },
  { value: 'bg', label: 'Български', flag: 'bg' },
  { value: 'sk', label: 'Slovenčina', flag: 'sk' },
  { value: 'sl', label: 'Slovenščina', flag: 'si' },
  { value: 'hr', label: 'Hrvatski', flag: 'hr' },
  { value: 'sr', label: 'Српски', flag: 'rs' },
  { value: 'lt', label: 'Lietuvių', flag: 'lt' },
  { value: 'lv', label: 'Latviešu', flag: 'lv' },
  { value: 'et', label: 'Eesti', flag: 'ee' },
  { value: 'is', label: 'Íslenska', flag: 'is' },
  // Catalan, Galician and Basque would all show Spain's flag, so each carries its own region's.
  { value: 'ca', label: 'Català', flag: 'es-ct' },
  { value: 'gl', label: 'Galego', flag: 'es-ga' },
  { value: 'eu', label: 'Euskara', flag: 'es-pv' },
  { value: 'id', label: 'Bahasa Indonesia', flag: 'id' },
  { value: 'ms', label: 'Bahasa Melayu', flag: 'my' },
  { value: 'hi', label: 'हिन्दी', flag: 'in' },
  { value: 'fa', label: 'فارسی', flag: 'ir' },
];
