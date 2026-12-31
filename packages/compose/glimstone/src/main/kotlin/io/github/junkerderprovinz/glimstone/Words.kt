package io.github.junkerderprovinz.glimstone

import androidx.compose.runtime.Immutable
import java.text.NumberFormat
import java.util.Locale

/** What a confirm button asks once it is armed, as `ConfirmButtonText` in the core. */
@Immutable
data class GlimConfirmText(val delete: String, val remove: String, val overwrite: String, val wipe: String, val armed: String)

/** The words in a tour's foot, as `TourText` in the core. */
@Immutable
class GlimTourText internal constructor(val back: String, val next: String, val close: String, val skip: String, private val count: String, private val language: String) {
    /** Where the tour stands, such as "2 of 5", with the numbers written the language's way. */
    fun progress(step: Int, steps: Int): String {
        val digits = NumberFormat.getIntegerInstance(Locale.forLanguageTag(language))
        return count.replace("{steps}", digits.format(steps)).replace("{step}", digits.format(step))
    }
}

/** The names of a time picker's two halves and the buttons of its sheet, as `TimePickerText` in the core. */
@Immutable
data class GlimTimeText(val hour: String, val minute: String, val cancel: String, val apply: String)

/** The names of the sign-in screens and of the group they stand in, as `SignInSceneText` in the core. */
@Immutable
data class GlimSignInSceneText(val label: String, val plain: String, val paper: String, val grains: String, val glass: String) {
    fun of(scene: GlimSignInScene) = when (scene) {
        GlimSignInScene.Plain -> plain
        GlimSignInScene.Paper -> paper
        GlimSignInScene.Grains -> grains
        GlimSignInScene.Glass -> glass
    }
}

/**
 * The words the components say themselves, in one of the core's languages.
 * [GlimStoneTheme] takes them from the system's language unless it is given
 * its own.
 */
@Immutable
class GlimWords internal constructor(val language: String, val confirm: GlimConfirmText, val tour: GlimTourText, val time: GlimTimeText, val signInScene: GlimSignInSceneText) {
    companion object {
        /** The languages the core has words for. */
        val languages: Set<String> get() = glimWordsByLanguage.keys

        // Android keeps the old ISO codes for Hebrew and Indonesian, and the
        // core files Norwegian under its macrolanguage.
        private val aliases = mapOf("iw" to "he", "in" to "id", "nb" to "no", "nn" to "no")

        /** The words for a language tag such as `de-AT`, falling back to its language and then to English. */
        fun of(tag: String): GlimWords {
            val code = tag.lowercase().split('-', '_').first().let { aliases[it] ?: it }
            return glimWordsByLanguage[code] ?: glimWordsByLanguage.getValue("en")
        }
    }
}
