package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Column
import androidx.compose.runtime.Composable
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
class ConfirmTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, words = GlimWords.of("de"), content = content) }

    @Test
    fun theFirstPressAsksAndDoesNothingYet() {
        var fired = 0
        show { GlimConfirmButton("Löschen", { fired++ }, glyph = GlimGlyphs.trash) }
        compose.onNodeWithContentDescription("Löschen").performClick()
        compose.onNodeWithContentDescription("Wirklich löschen?").assertExists()
        assertEquals(0, fired)
    }

    @Test
    fun theSecondPressConfirms() {
        var fired = 0
        show { GlimConfirmButton("Löschen", { fired++ }, glyph = GlimGlyphs.trash) }
        compose.onNodeWithContentDescription("Löschen").performClick()
        compose.onNodeWithContentDescription("Wirklich löschen?").performClick()
        assertEquals(1, fired)
        compose.onNodeWithContentDescription("Löschen").assertExists()
    }

    @Test
    fun itFallsBackByItselfAfterFourSeconds() {
        show { GlimConfirmButton("Löschen", {}, glyph = GlimGlyphs.trash) }
        compose.onNodeWithContentDescription("Löschen").performClick()
        compose.mainClock.advanceTimeBy(3_900)
        compose.onNodeWithContentDescription("Wirklich löschen?").assertExists()
        compose.mainClock.advanceTimeBy(200)
        compose.onNodeWithContentDescription("Löschen").assertExists()
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun itRestsAsWideAsItsWordsAndGrowsOnlyToAsk() {
        show { GlimConfirmButton("Löschen", {}, glyph = GlimGlyphs.trash) }
        val rest = compose.onNodeWithContentDescription("Löschen").getBoundsInRoot()
        compose.onNodeWithContentDescription("Löschen").performClick()
        val armed = compose.onNodeWithContentDescription("Wirklich löschen?").getBoundsInRoot()
        assertTrue(armed.right - armed.left > rest.right - rest.left)
        compose.mainClock.advanceTimeBy(4_100)
        val again = compose.onNodeWithContentDescription("Löschen").getBoundsInRoot()
        assertEquals(rest.right - rest.left, again.right - again.left)
    }

    @Test
    fun theVerbPicksTheQuestionAndAnOwnQuestionWins() {
        show {
            Column {
                GlimConfirmButton("Überschreiben", {}, verb = GlimConfirmVerb.Overwrite)
                GlimConfirmButton("Entfernen", {}, question = "Den Ort wirklich entfernen?")
            }
        }
        compose.onNodeWithContentDescription("Überschreiben").performClick()
        compose.onNodeWithContentDescription("Wirklich überschreiben?").assertExists()
        compose.onNodeWithContentDescription("Entfernen").performClick()
        compose.onNodeWithContentDescription("Den Ort wirklich entfernen?").assertExists()
    }

    @Test
    fun anArmedButtonTellsTheScreenReaderToPressAgain() {
        show { GlimConfirmButton("Löschen", {}) }
        compose.onNodeWithContentDescription("Löschen").performClick()
        compose.onNodeWithContentDescription("Wirklich löschen?")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Zum Bestätigen noch einmal drücken."))
    }
}
