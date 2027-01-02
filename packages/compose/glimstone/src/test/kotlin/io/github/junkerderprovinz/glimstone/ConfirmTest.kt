package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performMouseInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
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

    // A finger presses a spot on the screen, wherever the button went.
    private fun pressTwiceOn(label: String) {
        val box = compose.onNodeWithContentDescription(label).getBoundsInRoot()
        repeat(2) {
            compose.onRoot().performTouchInput { click(Offset(((box.left + box.right) / 2).toPx(), ((box.top + box.bottom) / 2).toPx())) }
            compose.waitForIdle()
        }
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun inANarrowListRowTheSameSpotAnswersTheQuestion() {
        var fired = 0
        show {
            Box(Modifier.width(300.dp)) {
                GlimListRow("Fernseher im Wohnzimmer", status = GlimRowStatus("Verbunden", GlimRowTone.Ok), end = {
                    GlimConfirmButton("Trennen", { fired++ }, glyph = GlimGlyphs.trash, mode = GlimLabelMode.Glyph, question = "Wirklich trennen?")
                })
            }
        }
        pressTwiceOn("Trennen")
        assertEquals(1, fired)
    }

    // A row as an app builds one: what does not fit beside the name goes under it.
    @Composable
    private fun WrappingRow(width: Int, badge: String, onConfirm: () -> Unit) = Box(Modifier.width(width.dp)) {
        GlimAskRow { asking ->
            FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                Box(Modifier.size(100.dp, 32.dp))
                if (!asking) GlimText(badge)
                GlimConfirmButton("Trennen", onConfirm, glyph = GlimGlyphs.trash, mode = GlimLabelMode.Glyph, question = "Wirklich trennen?")
            }
        }
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun inARowOfTheAppsOwnTheSameSpotAnswersAndTheBadgeMakesWay() {
        var fired = 0
        show { WrappingRow(220, "Verbunden") { fired++ } }
        val rest = compose.onNodeWithContentDescription("Trennen").getBoundsInRoot()
        compose.onNodeWithContentDescription("Trennen").performClick()
        compose.onNodeWithText("Verbunden").assertDoesNotExist()
        val asking = compose.onNodeWithContentDescription("Wirklich trennen?").getBoundsInRoot()
        assertEquals(rest.right.value, asking.right.value, 0.5f)
        assertEquals(rest.top.value, asking.top.value, 0.5f)
        compose.mainClock.advanceTimeBy(4_100)
        pressTwiceOn("Trennen")
        assertEquals(1, fired)
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun aQuestionStaysInsideItsRow() {
        show {
            Box(Modifier.width(300.dp)) {
                GlimAskRow {
                    Row(Modifier.fillMaxWidth()) {
                        GlimConfirmButton("Trennen", {}, glyph = GlimGlyphs.trash, mode = GlimLabelMode.Glyph, question = "Wirklich trennen?")
                    }
                }
            }
        }
        compose.onNodeWithContentDescription("Trennen").performClick()
        val asking = compose.onNodeWithContentDescription("Wirklich trennen?").getBoundsInRoot()
        assertEquals(0f, asking.left.value, 0.5f)
        assertTrue(asking.right > 100.dp)
    }

    @Test
    fun aButtonInASheetOpenedFromTheRowStillConfirms() {
        var fired = 0
        show {
            GlimAskRow {
                GlimSheet(true, "Verbindung", {}) { GlimConfirmButton("Trennen", { fired++ }, question = "Wirklich trennen?") }
            }
        }
        compose.onNodeWithContentDescription("Trennen").performClick()
        compose.onNodeWithContentDescription("Wirklich trennen?").performClick()
        assertEquals(1, fired)
    }
}
