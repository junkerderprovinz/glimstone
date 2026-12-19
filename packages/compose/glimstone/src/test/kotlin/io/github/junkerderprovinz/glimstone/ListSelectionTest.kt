package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.ColorPainter
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ListSelectionTest {
    @get:Rule
    val compose = createComposeRule()

    private val colors = GlimColors.Dark

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    private fun rows(selection: GlimListSelection<String>, opened: MutableList<String>) = show {
        Column {
            GlimListSelectionBar(selection, { "$it picked" }, "Clear selection") {
                GlimButton("Delete", { opened += "delete:" + selection.selected.joinToString(",") })
            }
            for (name in listOf("Alpha", "Beta", "Gamma")) {
                GlimListRow(name, selection, name, "Pick", onClick = { opened += name })
            }
        }
    }

    @Test
    fun aLongPressPicksTheRowAndEveryPressThenTurnsAPickOnOrOff() {
        val selection = GlimListSelection<String>()
        val opened = mutableListOf<String>()
        rows(selection, opened)
        compose.onNodeWithText("Alpha").performTouchInput { longClick() }
        compose.onNodeWithText("Alpha").assertIsSelected()
        compose.onNodeWithText("Beta").performClick()
        assertEquals(listOf("Alpha", "Beta"), selection.selected)
        compose.onNodeWithText("Alpha").performClick()
        compose.onNodeWithText("Alpha").assertIsNotSelected()
        compose.onNodeWithText("Beta").performClick()
        assertEquals(emptyList<String>(), selection.selected)
        assertEquals(emptyList<String>(), opened)
        compose.onNodeWithText("Beta").performClick()
        assertEquals(listOf("Beta"), opened)
    }

    @Test
    fun theLongPressSaysWhatItDoes() {
        rows(GlimListSelection(), mutableListOf())
        compose.onNodeWithText("Gamma").assert(SemanticsMatcher("long press picks") { it.config.getOrElseNullable(SemanticsActions.OnLongClick) { null }?.label == "Pick" })
    }

    @Test
    fun theBarStandsWhileRowsArePickedAndItsCrossLetsThemGo() {
        val selection = GlimListSelection<String>()
        val opened = mutableListOf<String>()
        rows(selection, opened)
        compose.onNodeWithText("1 picked").assertDoesNotExist()
        compose.onNodeWithText("Alpha").performTouchInput { longClick() }
        compose.onNodeWithText("Gamma").performClick()
        compose.onNodeWithText("2 picked").assertExists()
        compose.onNodeWithText("Delete", useUnmergedTree = true).performClick()
        assertEquals(listOf("delete:Alpha,Gamma"), opened)
        compose.onNodeWithContentDescription("Clear selection").performClick()
        assertEquals(emptyList<String>(), selection.selected)
        compose.onNodeWithText("2 picked").assertDoesNotExist()
    }

    @Test
    fun selectAllKeepsTheOrderAndPicksNothingTwice() {
        val selection = GlimListSelection<String>()
        selection.toggle("Beta")
        selection.selectAll(listOf("Alpha", "Beta", "Gamma"))
        assertEquals(listOf("Beta", "Alpha", "Gamma"), selection.selected)
    }

    @Test
    fun aPickedRowLiesOnTheAccentWashAndHoverLeavesItThere() {
        assertEquals(colors.accentSoft, colors.listRowFill(selected = true, reached = false))
        assertEquals(colors.accentSoft, colors.listRowFill(selected = true, reached = true))
        assertEquals(colors.hover, colors.listRowFill(selected = false, reached = true))
        assertEquals(Color.Transparent, colors.listRowFill(selected = false, reached = false))
        assertEquals(colors.accentInk, colors.listRowInk(selected = true))
        assertEquals(colors.stoneText, colors.listRowInk(selected = false))
    }

    @Test
    fun aGlyphTileFillsWithTheAccentWhileItsRowIsReached() {
        assertEquals(colors.accent to colors.accentContrast, colors.glyphTile(quiet = true, ground = true, active = true))
        assertEquals(colors.stoneSurface3 to colors.accentInk, colors.glyphTile(quiet = false, ground = true, active = false))
        assertEquals(Color.Transparent to colors.stoneTextSub, colors.glyphTile(quiet = true, ground = false, active = false))
        assertEquals(Color.Transparent to colors.accentInk, colors.glyphTile(quiet = false, ground = false, active = false))
    }

    @Test
    fun aTileIsAPictureTheRowNames() {
        show {
            Box(Modifier.testTag("glyph")) { GlimGlyphTile(GlimGlyphs.folder) }
        }
        compose.onNodeWithTag("glyph").assertWidthIsEqualTo(28.dp).assertHeightIsEqualTo(28.dp)
        val told = compose.onNodeWithTag("glyph").fetchSemanticsNode().children.flatMap { child -> child.config.map { it.key.name } }
        assertEquals(emptyList<String>(), told.filter { it == "ContentDescription" || it == "Text" || it == "Role" })
    }

    @Test
    fun anAppTileLeadsTheRowInTheTilesPlace() {
        val icon = ColorPainter(Color(0xFF3A76F0))
        show {
            Column(Modifier.width(360.dp)) {
                GlimListRow("Signal", Modifier.testTag("app"), lead = { GlimAppTile(icon, Modifier.testTag("icon")) })
                GlimListRow("Notes", Modifier.testTag("glyph"), glyph = GlimGlyphs.folder)
            }
        }
        val app = compose.onNodeWithTag("icon", useUnmergedTree = true).getBoundsInRoot()
        assertEquals(28f, (app.right - app.left).value, 0.5f)
        val signal = compose.onNodeWithText("Signal", useUnmergedTree = true).getBoundsInRoot().left
        val notes = compose.onNodeWithText("Notes", useUnmergedTree = true).getBoundsInRoot().left
        assertEquals(notes.value, signal.value, 0.5f)
    }
}
