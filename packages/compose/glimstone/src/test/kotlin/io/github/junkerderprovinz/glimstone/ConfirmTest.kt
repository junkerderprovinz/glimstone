package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performMouseInput
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun aShortQuestionLeavesTheButtonItsSize() {
        show { GlimConfirmButton("Einstellungen von Montag zurückholen", {}, question = "Wirklich?") }
        val rest = compose.onNodeWithContentDescription("Einstellungen von Montag zurückholen").getBoundsInRoot()
        compose.onNodeWithContentDescription("Einstellungen von Montag zurückholen").performClick()
        val armed = compose.onNodeWithContentDescription("Wirklich?").getBoundsInRoot()
        assertEquals((rest.right - rest.left).value, (armed.right - armed.left).value, 1f)
        assertEquals((rest.bottom - rest.top).value, (armed.bottom - armed.top).value, 1f)
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun aKeyButtonIsAsTallAsTheKeyButtonBesideItAtRestAndAsking() {
        show {
            Row {
                GlimButton("Abbrechen", {}, size = GlimButtonSize.Key)
                GlimConfirmButton("Löschen", {}, size = GlimButtonSize.Key)
            }
        }
        fun height(name: String) = compose.onNodeWithContentDescription(name).getBoundsInRoot().let { (it.bottom - it.top).value }
        assertEquals(height("Abbrechen"), height("Löschen"), 0.5f)
        compose.onNodeWithContentDescription("Löschen").performClick()
        assertEquals(height("Abbrechen"), height("Wirklich löschen?"), 0.5f)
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

    private fun pixels(name: String) = compose.onNodeWithContentDescription(name).captureToImage().toPixelMap()

    private fun ground(name: String) = pixels(name).let { it[it.width / 2, 4] }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun itRestsLikeTheButtonsAroundItAndTakesTheAccentOnlyAsAMainButton() {
        show {
            Column {
                GlimButton("Öffnen", {})
                GlimConfirmButton("Löschen", {})
                GlimButton("Sichern", {}, tone = GlimTone.Accent)
                GlimConfirmButton("Überschreiben", {}, tone = GlimTone.Accent)
            }
        }
        assertEquals(ground("Öffnen"), ground("Löschen"))
        assertEquals(ground("Sichern"), ground("Überschreiben"))
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun theGlyphOfAnAskingButtonKeepsTheInkOfItsWordsUnderThePointer() {
        var tint = Color.Unspecified
        show {
            tint = GlimTheme.colors.accentInk
            GlimConfirmButton("Löschen", {}, glyph = GlimGlyphs.trash)
        }
        fun tinted(name: String) = pixels(name).let { map ->
            (0 until map.width).any { x -> (0 until map.height).any { y -> map[x, y].toArgb() == tint.toArgb() } }
        }
        compose.onNodeWithContentDescription("Löschen").performMouseInput { moveTo(center) }
        compose.waitForIdle()
        assertTrue(tinted("Löschen"))
        compose.onNodeWithContentDescription("Löschen").performClick()
        compose.onNodeWithContentDescription("Wirklich löschen?").performMouseInput { moveTo(center) }
        compose.waitForIdle()
        assertFalse(tinted("Wirklich löschen?"))
    }
}
