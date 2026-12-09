import { regionLocale } from "@glimstone/core";

// The demos pin the browser's languages, so the automatic choice finds the
// United States on every machine and the tests can name it.
export const REGION_LANG = "en-GB";
export const REGION_WANTED = ["en-US"];

/** The demo's sample date as the region in force writes it. */
export const regionDate = (region: string) => new Intl.DateTimeFormat(regionLocale(REGION_LANG, region, REGION_WANTED)).format(new Date(2026, 11, 9));
