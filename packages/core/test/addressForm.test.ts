import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';

// The words that betray the other form of address. French, Indonesian, Malay,
// Hindi, Russian and Ukrainian speak to the reader politely, the rest as a
// friend would. Words that also mean something else (Italian "lei", Finnish
// "te") are left out.
const OTHER_FORM: Record<string, string> = {
  bg: 'вас ваш ваша ваше ваши вашия вашата вашето вашите можете искате изберете въведете влезте',
  ca: 'vostè vostre vostra vostres podeu voleu trieu introduïu torneu inicieu escriviu',
  cs: 'vás vám váš vaše vaši vašeho vašem vašich můžete chcete vyberte zadejte',
  el: 'σας εσάς εσείς μπορείτε θέλετε επιλέξτε διαλέξτε',
  es: 'usted ustedes seleccione introduzca pulse',
  et: 'teie teid teile teil saate valige sisestage',
  fa: 'شما کنید می‌کنید می‌توانید می‌خواهید دارید بزنید',
  fi: 'teidän teitä teille voitte valitkaa',
  fr: 'tu ton tes toi choisis veux peux',
  gl: 'vostede vostedes introduza prema',
  he: 'לכם שלכם אתכם אתם בחרו לחצו משלכם',
  hi: 'तुम तुम्हारा तुम्हारी तुम्हारे तुम्हें चुनो करो खोलो',
  hr: 'vas vam vaš vaša vaše vaši vašem možete želite odaberite unesite',
  hu: 'ön önt önnek önök válasszon kattintson próbálja',
  id: 'kamu kau ponselmu',
  it: 'vostro vostra vostri vostre scelga inserisca',
  lt: 'jūs jūsų jums galite norite pasirinkite įveskite',
  lv: 'jūs jūsu jums varat vēlaties izvēlieties ievadiet',
  ms: 'kamu awak telefonmu',
  nl: 'uw uzelf',
  pl: 'państwo państwa możecie wybierzcie',
  pt: 'você vocês selecione introduza arraste compare recarregue',
  ro: 'dumneavoastră dvs puteți doriți alegeți introduceți',
  ru: 'ты тебя тебе твой твоя твоё твою твои твоего твоей твоих можешь хочешь выбери введи',
  sk: 'vás vám váš vaša vaše vaši vašej vášho môžete chcete vyberte zadajte',
  sl: 'vas vam vaš vaša vaše želite izberite vnesite',
  sr: 'вас вам ваш ваша ваше ваши можете желите изаберите унесите',
  tr: 'sizin sizi istiyorsanız isterseniz seçin',
  uk: 'ти тебе тобі твій твоя твоє твою твої твого твоєї твоїх можеш хочеш вибери введи',
};

const src = new URL('../src/', import.meta.url);

function strings(value: unknown, key: string): [string, string][] {
  if (typeof value === 'string') return [[key, value]];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => strings(v, key ? `${key}.${k}` : k));
}

test('each language keeps to one form of address', async () => {
  const found: string[] = [];
  for (const folder of readdirSync(src).filter((d) => d.endsWith('Locales'))) {
    for (const [lang, words] of Object.entries(OTHER_FORM)) {
      const inWord = '[\\p{L}\\p{M}\\u200c]';
      const other = new RegExp(`(?<!${inWord})(?:${words.replaceAll(' ', '|')})(?!${inWord})`, 'giu');
      const table = await import(new URL(`${folder}/${lang}.ts`, src).href);
      for (const [key, text] of strings(table[lang], '')) {
        for (const word of text.replace(/\{\w+\}/g, '').match(other) ?? []) found.push(`${folder} ${lang} ${key}: ${word}`);
      }
    }
  }
  assert.deepEqual(found, []);
});
