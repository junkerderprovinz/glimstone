import 'dart:ui' show Locale, PlatformDispatcher;

// en-XA, ar-XB and en-XC stretch, mirror and pad the text for testing, and a
// region in their place would turn them back into plain English or Arabic.
const _pseudo = {'XA', 'XB', 'XC'};

String _family(String language) => language == 'nb' || language == 'nn' ? 'no' : language;

/// The locale an app formats with, as `regionLocale` in the core: [lang], the
/// app's own locale for its language, moved to the picked [region], or with
/// none picked to the first of [wanted] that speaks the same language and
/// names a country. [wanted] defaults to the device's languages.
Locale regionLocale(Locale lang, String region, [List<Locale>? wanted]) {
  if (_pseudo.contains(lang.countryCode)) return lang;
  var country = region.toUpperCase();
  if (country.isEmpty) {
    for (final tag in wanted ?? PlatformDispatcher.instance.locales) {
      final named = tag.countryCode ?? '';
      if (named.isNotEmpty && _family(tag.languageCode) == _family(lang.languageCode)) {
        country = named;
        break;
      }
    }
  }
  if (country.isEmpty) return lang;
  return Locale.fromSubtags(languageCode: lang.languageCode, scriptCode: lang.scriptCode, countryCode: country);
}
