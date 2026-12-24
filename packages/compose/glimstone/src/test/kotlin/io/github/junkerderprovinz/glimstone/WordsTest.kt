package io.github.junkerderprovinz.glimstone

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WordsTest {
    @Test
    fun aRegionalTagFindsItsLanguage() {
        assertEquals("Wirklich löschen?", GlimWords.of("de-AT").confirm.delete)
    }

    @Test
    fun aLanguageWithoutWordsFallsBackToEnglish() {
        assertEquals("en", GlimWords.of("xx-YY").language)
    }

    @Test
    fun androidsOwnCodesFindTheirLanguage() {
        assertEquals("no", GlimWords.of("nb-NO").language)
        assertEquals("he", GlimWords.of("iw").language)
        assertEquals("id", GlimWords.of("in-ID").language)
    }

    @Test
    fun theTourCountsInItsLanguage() {
        assertEquals("2 von 5", GlimWords.of("de").tour.progress(2, 5))
    }

    @Test
    fun everyLanguageHasEveryWord() {
        assertEquals(42, GlimWords.languages.size)
        for (code in GlimWords.languages) {
            val w = GlimWords.of(code)
            val all = listOf(w.confirm.delete, w.confirm.remove, w.confirm.overwrite, w.confirm.wipe, w.confirm.armed, w.tour.back, w.tour.next, w.tour.close, w.time.hour, w.time.minute, w.time.cancel, w.time.apply)
            assertTrue(code, all.all { it.isNotBlank() })
            val count = w.tour.progress(1, 3)
            assertTrue("$code: $count", !count.contains('{'))
        }
    }
}
