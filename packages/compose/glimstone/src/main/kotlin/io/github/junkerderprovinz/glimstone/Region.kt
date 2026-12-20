package io.github.junkerderprovinz.glimstone

import android.os.LocaleList
import java.util.Locale

// en-XA, ar-XB and en-XC stretch, mirror and pad the text for testing, and a
// region in their place would turn them back into plain English or Arabic.
private val PSEUDO = setOf("XA", "XB", "XC")

private fun family(language: String) = if (language == "nb" || language == "nn") "no" else language

/**
 * The locale an app formats with, as `regionLocale` in the core: [lang], the
 * app's own locale for its language, moved to the picked [region], or with
 * none picked to the first of [wanted] that speaks the same language and names
 * a country. [wanted] defaults to the device's languages.
 */
fun regionLocale(lang: Locale, region: String, wanted: List<Locale> = deviceLocales()): Locale {
    if (lang.country in PSEUDO) return lang
    var country = region.uppercase(Locale.ROOT)
    if (country.isEmpty()) {
        country = wanted.firstOrNull { it.country.isNotEmpty() && family(it.language) == family(lang.language) }?.country.orEmpty()
    }
    if (country.isEmpty()) return lang
    return Locale.Builder().setLanguage(lang.language).setScript(lang.script).setRegion(country).build()
}

private fun deviceLocales(): List<Locale> = LocaleList.getDefault().let { list -> List(list.size()) { list[it] } }
