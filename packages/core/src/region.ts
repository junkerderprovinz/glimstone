// The region setting: which country's way of writing dates, times and numbers
// an app follows, apart from the language it speaks. English reads 12/09/2026
// in the United States and 09/12/2026 in Britain, and an Austrian who keeps a
// German app still wants the Austrian month names.
//
// A cache that keys on the language alone serves the wrong region after a
// change, so anything formatted ahead of time keys on regionLocale() instead.

import type { ComponentWords } from './componentWords.ts';
import { en } from './componentLocales/en.ts';
import { flagEmoji } from './flagEmoji.ts';

export type RegionText = ComponentWords['region'];
export const REGION_TEXT: RegionText = en.region;

/** Every ISO 3166-1 country, and Kosovo, which has a user-assigned code. */
export const REGIONS: readonly string[] = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR ' +
  'GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP ' +
  'KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT ' +
  'MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW ' +
  'SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG ' +
  'UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

// en-XA, ar-XB and en-XC stretch, mirror and pad the text for testing, and a
// region in their place would turn them back into plain English or Arabic.
const PSEUDO = new Set(['XA', 'XB', 'XC']);

const NORWEGIAN: Record<string, string> = { nb: 'no', nn: 'no' };
const family = (language: string) => NORWEGIAN[language] ?? language;

function browserTags(): readonly string[] {
  if (typeof navigator === 'undefined') return [];
  return navigator.languages ?? [navigator.language];
}

/**
 * regionLocale returns the locale an app formats with: `lang`, the app's own
 * locale for its language such as `en-GB`, moved to the picked `region`, or
 * with none picked to the first tag in `wanted` that speaks the same language
 * and names a region. Bokmål, Nynorsk and Norwegian count as one language.
 */
export function regionLocale(lang: string, region: string, wanted: readonly string[] = browserTags()): string {
  const own = new Intl.Locale(lang);
  if (own.region && PSEUDO.has(own.region)) return lang;
  const country =
    region.toUpperCase() ||
    wanted.map((tag) => new Intl.Locale(tag)).find((tag) => tag.region && family(tag.language) === family(own.language))?.region;
  return country ? new Intl.Locale(own.baseName, { region: country }).toString() : lang;
}

/** foundRegion names the country the automatic choice resolves to, filling in the likeliest one for a bare language. */
export function foundRegion(lang: string, wanted: readonly string[] = browserTags()): string {
  return new Intl.Locale(regionLocale(lang, '', wanted)).maximize().region ?? '';
}

export interface RegionOption {
  /** The country code, or empty for the automatic choice. */
  value: string;
  label: string;
  /** The country whose flag it shows, the one found for the automatic choice. */
  flag: string;
}

/**
 * regionOptions lists the automatic choice first, its label `auto` with
 * "{region}" naming the country it found, then every country by its name in
 * the app's language and in that language's order.
 */
export function regionOptions(lang: string, auto: string, wanted: readonly string[] = browserTags()): RegionOption[] {
  const names = new Intl.DisplayNames([lang], { type: 'region' });
  const found = foundRegion(lang, wanted);
  const countries = REGIONS.map((code) => ({ value: code, label: names.of(code) ?? code, flag: code }));
  countries.sort((a, b) => a.label.localeCompare(b.label, lang));
  return [{ value: '', label: auto.replace('{region}', names.of(found) ?? found), flag: found }, ...countries];
}

/**
 * regionFlag gives what a flag glyph carries: its emoji, which shows until
 * flags.css paints the flag-icons drawing over it, and the code that sheet
 * keys on as `data-flag`.
 */
export function regionFlag(code: string): { flag: string; text: string } {
  return { flag: code.toLowerCase(), text: flagEmoji(code) };
}
