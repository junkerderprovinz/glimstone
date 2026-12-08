// Every table at once, for an app that picks its language at run time, from
// @glimstone/core/relayCardTexts. An app with one language imports its own
// module from relayLocales/ instead, and English comes with the core.

import type { RelayCardText } from "./relayCard.ts";
import { en } from "./relayLocales/en.ts";
import { de } from "./relayLocales/de.ts";
import { ar } from "./relayLocales/ar.ts";
import { bg } from "./relayLocales/bg.ts";
import { ca } from "./relayLocales/ca.ts";
import { cs } from "./relayLocales/cs.ts";
import { da } from "./relayLocales/da.ts";
import { el } from "./relayLocales/el.ts";
import { es } from "./relayLocales/es.ts";
import { et } from "./relayLocales/et.ts";
import { eu } from "./relayLocales/eu.ts";
import { fa } from "./relayLocales/fa.ts";
import { fi } from "./relayLocales/fi.ts";
import { fr } from "./relayLocales/fr.ts";
import { gl } from "./relayLocales/gl.ts";
import { he } from "./relayLocales/he.ts";
import { hi } from "./relayLocales/hi.ts";
import { hr } from "./relayLocales/hr.ts";
import { hu } from "./relayLocales/hu.ts";
import { id } from "./relayLocales/id.ts";
import { is } from "./relayLocales/is.ts";
import { it } from "./relayLocales/it.ts";
import { ja } from "./relayLocales/ja.ts";
import { ko } from "./relayLocales/ko.ts";
import { lt } from "./relayLocales/lt.ts";
import { lv } from "./relayLocales/lv.ts";
import { ms } from "./relayLocales/ms.ts";
import { nl } from "./relayLocales/nl.ts";
import { no } from "./relayLocales/no.ts";
import { pl } from "./relayLocales/pl.ts";
import { pt } from "./relayLocales/pt.ts";
import { ro } from "./relayLocales/ro.ts";
import { ru } from "./relayLocales/ru.ts";
import { sk } from "./relayLocales/sk.ts";
import { sl } from "./relayLocales/sl.ts";
import { sr } from "./relayLocales/sr.ts";
import { sv } from "./relayLocales/sv.ts";
import { th } from "./relayLocales/th.ts";
import { tr } from "./relayLocales/tr.ts";
import { uk } from "./relayLocales/uk.ts";
import { vi } from "./relayLocales/vi.ts";
import { zh } from "./relayLocales/zh.ts";

const TEXTS: Record<string, RelayCardText> = { en, de, ar, bg, ca, cs, da, el, es, et, eu, fa, fi, fr, gl, he, hi, hr, hu, id, is, it, ja, ko, lt, lv, ms, nl, no, pl, pt, ro, ru, sk, sl, sr, sv, th, tr, uk, vi, zh };

/** The languages GlimStone carries the relay card in, the same as the glossary's. */
export const RELAY_CARD_LANGUAGES = Object.keys(TEXTS);

export { en as relayCardTextEn } from "./relayLocales/en.ts";

/** The card's words for a language tag such as `pt-BR`: its own, its base language's, or English. */
export function relayCardText(lang: string): RelayCardText {
  const tag = lang.toLowerCase();
  return TEXTS[tag] ?? TEXTS[tag.split(/[-_]/)[0]!] ?? en;
}
