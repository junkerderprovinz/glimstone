package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.style.Hyphens
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "de-w360dp-h800dp")
class LargeTextTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(fontScale: Float = 1f, content: @Composable () -> Unit) = compose.setContent {
        CompositionLocalProvider(LocalDensity provides Density(LocalDensity.current.density, fontScale)) {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content)
        }
    }

    private fun SemanticsNodeInteraction.height() = getBoundsInRoot().let { it.bottom - it.top }

    private fun SemanticsNodeInteraction.width() = getBoundsInRoot().let { it.right - it.left }

    private fun textOf(text: String): TextLayoutResult = mutableListOf<TextLayoutResult>().also {
        compose.onNodeWithText(text, useUnmergedTree = true).fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!(it)
    }.single()

    @Test
    fun aBadgeGrowsWithTheFontSizeInsteadOfCuttingItsWords() {
        show(1.5f) {
            Column {
                GlimBadge("klein", size = GlimBadgeSize.Small)
                GlimBadge("mittel")
                GlimBadge("groß", size = GlimBadgeSize.Large)
            }
        }
        for (text in listOf("klein", "mittel", "groß")) assertFalse(text, textOf(text).didOverflowHeight)
    }

    @Test
    fun aButtonGrowsWithTheFontSize() {
        show(2f) { GlimButton("Sichern", {}) }
        assertTrue(compose.onNodeWithContentDescription("Sichern").height() > GlimMetrics.btnH)
    }

    @Test
    fun aCardTitleGrowsWithTheFontSizeAndStaysOnTheEdge() {
        show(2f) { Box(Modifier.padding(top = 40.dp)) { GlimCard(title = "Übersicht") { Box(Modifier.size(10.dp)) } } }
        val notch = compose.onNodeWithContentDescription("Übersicht").getBoundsInRoot()
        assertTrue(notch.bottom - notch.top >= 31.dp)
        assertEquals(40f, ((notch.top + notch.bottom) / 2).value, 0.5f)
    }

    @Test
    fun aButtonTellsItsParentHowNarrowItsWordsCanStand() {
        show {
            Column {
                Box(Modifier.width(IntrinsicSize.Min)) { GlimButton("Einstellungen", {}, Modifier.testTag("least")) }
                Box(Modifier.width(IntrinsicSize.Max)) { GlimButton("Einstellungen", {}, Modifier.testTag("most")) }
            }
        }
        assertTrue(compose.onNodeWithTag("least").width() < GlimMetrics.btnWSm)
        assertEquals(GlimMetrics.btnWSm.value, compose.onNodeWithTag("most").width().value, 0.5f)
    }

    @Test
    fun theTwoButtonsOfAWindowShareItsFootOnAPhone() {
        show { GlimSheet(true, "Sicherung", {}, actions = listOf(GlimSheetAction("Sichern", { true })), cancelLabel = "Abbrechen", closeLabel = "Schließen") {} }
        val close = compose.onNodeWithContentDescription("Schließen").getBoundsInRoot()
        val save = compose.onNodeWithContentDescription("Sichern").getBoundsInRoot()
        assertEquals(close.top.value, save.top.value, 0.5f)
        assertEquals((close.right - close.left).value, (save.right - save.left).value, 0.5f)
        assertEquals(20f, close.left.value, 0.5f)
    }

    @Test
    @Config(qualifiers = "de-w800dp-h1000dp")
    fun theButtonsOfAWiderWindowStandAsWideAsTheirWords() {
        show { GlimSheet(true, "Sicherung", {}, actions = listOf(GlimSheetAction("Einstellungen", { true })), cancelLabel = "Abbrechen", closeLabel = "Schließen") {} }
        val close = compose.onNodeWithContentDescription("Schließen").getBoundsInRoot()
        val settings = compose.onNodeWithContentDescription("Einstellungen").getBoundsInRoot()
        assertEquals(close.top.value, settings.top.value, 0.5f)
        assertTrue(settings.right - settings.left < GlimMetrics.btnWSm)
    }

    @Test
    fun aWindowButtonLongerThanItsFootRunsOntoASecondLine() {
        val label = "Wiederherstellungscodes herunterladen und danach schließen"
        show { GlimSheet(true, "Codes", {}, actions = listOf(GlimSheetAction(label, { true }))) {} }
        assertTrue(compose.onNodeWithContentDescription(label).height() > GlimMetrics.btnHKey)
    }

    private fun tourStep(fontScale: Float) = show(fontScale) {
        val steps = List(3) { GlimTourStep("Speicherort", "Hier wählst du, wo die Sicherung liegt.", action = GlimTourAction("Öffnen") {}) }
        TourLayer(rememberGlimTourState(), steps, 1, {}, {})
    }

    private fun assertEveryTourButtonIsWhole() {
        val screen = compose.onRoot().getBoundsInRoot()
        for (label in listOf("Überspringen", "Öffnen", "Zurück", "Weiter")) {
            val words = textOf(label)
            assertFalse("$label is cut", words.isLineEllipsized(0) || words.didOverflowHeight)
            assertEquals("$label stands on one line", 1, words.lineCount)
            val button = compose.onNodeWithContentDescription(label).getBoundsInRoot()
            assertTrue("$label is narrower than its words", button.right - button.left >= with(compose.density) { words.size.width.toDp() } + GlimMetrics.btnPadX * 2)
            assertTrue("$label leaves the window", button.left >= 24.dp && button.right <= screen.right - 24.dp)
        }
    }

    @Test
    fun aTourStepShowsEveryButtonWholeOnAPhone() {
        tourStep(1f)
        assertEveryTourButtonIsWhole()
    }

    @Test
    fun aTourStepShowsEveryButtonWholeInLargeType() {
        tourStep(1.5f)
        assertEveryTourButtonIsWhole()
    }

    @Test
    fun aTourStepSetsItsDotsOverSkipAndTheOtherButtonsAtTheEnd() {
        tourStep(1f)
        val dots = compose.onNodeWithContentDescription("2 von 3").getBoundsInRoot()
        val skip = compose.onNodeWithContentDescription("Überspringen").getBoundsInRoot()
        val back = compose.onNodeWithContentDescription("Zurück").getBoundsInRoot()
        val next = compose.onNodeWithContentDescription("Weiter").getBoundsInRoot()
        assertTrue(dots.right - dots.left >= 40.dp)
        assertTrue(dots.bottom < skip.top)
        assertEquals(dots.left.value, skip.left.value, 0.5f)
        assertEquals(back.top.value, next.top.value, 0.5f)
        assertEquals(360f - 8 - 16, next.right.value, 0.5f)
    }

    @Test
    fun runningTextHyphenatesItsLongWords() {
        show { GlimText("Wiederherstellungsschlüssel", Modifier.width(120.dp)) }
        assertEquals(Hyphens.Auto, textOf("Wiederherstellungsschlüssel").layoutInput.style.hyphens)
    }

    @Test
    fun aLongListNameWrapsInsteadOfEndingInDots() {
        val name = "Tägliche Sicherung der Familienfotos auf den zweiten Speicher"
        show { Box(Modifier.width(320.dp)) { GlimListRow(name, glyph = GlimGlyphs.save) } }
        assertTrue(textOf(name).lineCount > 1)
        assertFalse(textOf(name).hasVisualOverflow)
    }

    @Test
    fun controlsThatWouldSqueezeAListNameStandUnderIt() {
        show {
            Box(Modifier.width(320.dp).testTag("row")) {
                GlimListRow("Familienfotos", Modifier.fillMaxWidth(), glyph = GlimGlyphs.save) { Box(Modifier.size(200.dp, 32.dp).testTag("acts")) }
            }
        }
        val row = compose.onNodeWithTag("row").getBoundsInRoot()
        val name = compose.onNodeWithText("Familienfotos", useUnmergedTree = true).getBoundsInRoot()
        val acts = compose.onNodeWithTag("acts", useUnmergedTree = true).getBoundsInRoot()
        assertTrue(acts.top >= name.bottom)
        assertEquals((row.right - GlimMetrics.space4).value, acts.right.value, 0.5f)
        assertTrue(row.bottom >= acts.bottom)
    }

    @Test
    fun aStatusAndAValueThatWouldBreakAListNameStandUnderIt() {
        show(2f) {
            Box(Modifier.width(280.dp)) {
                GlimListRow("Nextcloud", Modifier.fillMaxWidth(), glyph = GlimGlyphs.save, status = GlimRowStatus("Fehler", GlimRowTone.Fail), value = "128,5 GB")
            }
        }
        assertEquals(1, textOf("Nextcloud").lineCount)
        assertFalse(textOf("128,5 GB").didOverflowWidth)
        assertTrue(compose.onNodeWithText("Fehler", useUnmergedTree = true).getBoundsInRoot().top >= compose.onNodeWithText("Nextcloud", useUnmergedTree = true).getBoundsInRoot().bottom)
    }

    @Test
    fun controlsWithRoomStayBesideAListName() {
        show {
            Box(Modifier.width(320.dp)) {
                GlimListRow("Familienfotos", Modifier.fillMaxWidth(), glyph = GlimGlyphs.save) { Box(Modifier.size(80.dp, 32.dp).testTag("acts")) }
            }
        }
        val name = compose.onNodeWithText("Familienfotos", useUnmergedTree = true).getBoundsInRoot()
        val acts = compose.onNodeWithTag("acts", useUnmergedTree = true).getBoundsInRoot()
        assertEquals(((name.top + name.bottom) / 2).value, ((acts.top + acts.bottom) / 2).value, 0.5f)
    }
}
