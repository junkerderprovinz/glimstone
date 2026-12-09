import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:glimstone/glimstone.dart';

void main() {
  test('a picked region wins over the device', () {
    expect(regionLocale(const Locale('en', 'GB'), 'US', const [Locale('en', 'GB')]), const Locale('en', 'US'));
    expect(regionLocale(const Locale('de', 'AT'), 'ch', const [Locale('de', 'DE')]), const Locale('de', 'CH'));
  });

  test('without a pick the first device language in the app language that names a country decides', () {
    const wanted = [Locale('de', 'AT'), Locale('en'), Locale('en', 'US'), Locale('en', 'AU')];
    expect(regionLocale(const Locale('en', 'GB'), '', wanted), const Locale('en', 'US'));
  });

  test('a device that names no country in the app language keeps the app locale', () {
    expect(regionLocale(const Locale('pt', 'PT'), '', const [Locale('fr', 'FR')]), const Locale('pt', 'PT'));
    expect(regionLocale(const Locale('en', 'GB'), '', const [Locale('en')]), const Locale('en', 'GB'));
  });

  test('Bokmål and Nynorsk count as Norwegian', () {
    expect(regionLocale(const Locale('nb', 'NO'), '', const [Locale('nn', 'SJ')]), const Locale('nb', 'SJ'));
  });

  test('the region keeps the script of the language', () {
    const lang = Locale.fromSubtags(languageCode: 'zh', scriptCode: 'Hans', countryCode: 'CN');
    expect(regionLocale(lang, 'TW', const []), const Locale.fromSubtags(languageCode: 'zh', scriptCode: 'Hans', countryCode: 'TW'));
  });

  test('pseudo languages pass through untouched', () {
    expect(regionLocale(const Locale('en', 'XA'), 'US', const [Locale('en', 'US')]), const Locale('en', 'XA'));
  });
}
