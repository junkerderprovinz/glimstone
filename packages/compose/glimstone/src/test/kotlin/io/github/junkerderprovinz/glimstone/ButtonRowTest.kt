package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "en-w360dp-h800dp")
class ButtonRowTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent {
        GlimStoneTheme(dark = true, motion = GlimMotion.Off) { Box(Modifier.width(308.dp)) { content() } }
    }

    private fun row(vararg labels: String) = show { GlimButtonRow { for (label in labels) GlimButton(label, {}) } }

    private fun box(label: String) = compose.onNodeWithContentDescription(label).getBoundsInRoot()

    private fun assertSpans(label: String, left: Float, right: Float) {
        assertEquals("$label starts", left, box(label).left.value, 0.5f)
        assertEquals("$label ends", right, box(label).right.value, 0.5f)
    }

    @Test
    fun twoThatFitShareTheLineInEqualHalves() {
        row("Paste", "Scan QR code")
        assertSpans("Paste", 0f, 150f)
        assertSpans("Scan QR code", 158f, 308f)
        assertEquals(box("Paste").top.value, box("Scan QR code").top.value, 0.5f)
    }

    @Test
    fun theLastOfThreeTakesTheWholeLine() {
        row("Paste", "Scan", "Pair")
        assertSpans("Pair", 0f, 308f)
        assertEquals(8f, box("Pair").top.value - box("Paste").bottom.value, 0.5f)
    }

    @Test
    fun aLongerOneKeepsItsWordsAndTheOtherTakesTheRest() {
        row("Back", "Save the recovery codes")
        assertEquals(box("Back").top.value, box("Save the recovery codes").top.value, 0.5f)
        assertTrue(box("Back").right < 150.dp)
        assertSpans("Save the recovery codes", box("Back").right.value + 8f, 308f)
    }

    @Test
    fun twoThatDoNotFitTakeALineEach() {
        row("Export all the settings", "Import all the settings")
        assertSpans("Export all the settings", 0f, 308f)
        assertSpans("Import all the settings", 0f, 308f)
    }

    @Test
    fun aGlyphAloneKeepsItsSize() {
        show { GlimButtonRow { GlimButton("Save", {}, glyph = GlimGlyphs.save, mode = GlimLabelMode.Glyph) } }
        assertTrue(box("Save").right - box("Save").left < GlimMetrics.btnWXs)
        assertEquals(308f, box("Save").right.value, 0.5f)
    }

    @Test
    fun aQuestionKeepsThePlaceOfItsButton() {
        show {
            GlimButtonRow {
                GlimButton("Cancel", {})
                GlimConfirmButton("Delete", {}, question = "Really delete all of the backups?")
            }
        }
        compose.onNodeWithContentDescription("Delete").performClick()
        assertSpans("Really delete all of the backups?", 158f, 308f)
        assertSpans("Cancel", 0f, 150f)
    }

    @Test
    @Config(qualifiers = "en-w800dp-h1000dp")
    fun inAWiderWindowTheyKeepTheirWidthAtTheEnd() {
        row("Back", "Next")
        assertSpans("Next", 308f - GlimMetrics.btnWXs.value, 308f)
        assertEquals(box("Next").left.value - 8f, box("Back").right.value, 0.5f)
    }

    @Test
    fun theButtonOfAnEmptyCardFillsItClearOfTheWords() {
        show { GlimEmptyState("No backups yet", nested = true) { GlimButton("Add a backup", {}) } }
        assertSpans("Add a backup", 0f, 308f)
    }
}
