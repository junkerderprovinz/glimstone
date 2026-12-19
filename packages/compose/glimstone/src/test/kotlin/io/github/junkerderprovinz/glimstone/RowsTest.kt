package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertHasClickAction
import androidx.compose.ui.test.assertHasNoClickAction
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
class RowsTest {
    @get:Rule
    val compose = createComposeRule()

    private val pages = listOf(
        GlimSettingsPage("general", "General", GlimGlyphs.tabGeneral),
        GlimSettingsPage("look", "Look", GlimGlyphs.tabLook),
        GlimSettingsPage("sync", "Sync", GlimGlyphs.sync),
    )
    private val info = GlimSettingsPage("info", "Info", GlimGlyphs.info)

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    private fun role(role: Role) = SemanticsMatcher.expectValue(SemanticsProperties.Role, role)

    @Test
    fun theTilesStandAcrossTheWidthWithInfoLast() {
        var opened: String? = null
        show {
            Box(Modifier.width(360.dp).testTag("column")) {
                GlimSettingsTiles(pages, info, { opened = it }, Modifier.fillMaxWidth())
            }
        }
        val column = compose.onNodeWithTag("column").getBoundsInRoot()
        val tops = (pages + info).map { compose.onNodeWithText(it.label).getBoundsInRoot() }
        tops.forEach {
            assertEquals(48f, (it.bottom - it.top).value, 0.5f)
            assertEquals(column.left.value, it.left.value, 0.5f)
            assertEquals(column.right.value, it.right.value, 0.5f)
        }
        assertEquals(8f, (tops[1].top - tops[0].bottom).value, 0.5f)
        assertTrue(tops.last().top > tops.dropLast(1).maxOf { it.top })
        compose.onNodeWithText("Info").assert(role(Role.Button)).performClick()
        assertEquals("info", opened)
    }

    @Test
    fun onAPhoneEachTileLeadsOnWithAChevron() {
        show { GlimSettingsTiles(pages, info, {}) }
        compose.onAllNodesWithTag(GlimSettingsTags.CHEVRON, useUnmergedTree = true).assertCountEquals(pages.size + 1)
    }

    @Test
    fun besideItsPageTheChosenTileIsSelectedAndNoTileHasAChevron() {
        show { GlimSettingsTiles(pages, info, {}, selected = "look") }
        compose.onNodeWithText("Look").assertIsSelected()
        compose.onAllNodesWithTag(GlimSettingsTags.CHEVRON, useUnmergedTree = true).assertCountEquals(0)
    }

    @Test
    fun theBackLinkLeadsToTheTiles() {
        var back = false
        show { GlimSettingsBack("Settings", { back = true }) }
        compose.onNodeWithText("Settings").assert(role(Role.Button)).performClick()
        assertTrue(back)
    }

    @Test
    fun aFieldRowHoldsItsNameAtTheStartAndItsControlAtTheEnd() {
        show {
            Box(Modifier.width(360.dp).testTag("row")) {
                GlimFieldRow("Name", Modifier.fillMaxWidth()) { Box(Modifier.size(120.dp, 32.dp).testTag("control")) }
            }
        }
        val row = compose.onNodeWithTag("row").getBoundsInRoot()
        val name = compose.onNodeWithText("Name").getBoundsInRoot()
        val control = compose.onNodeWithTag("control").getBoundsInRoot()
        assertEquals(row.left.value, name.left.value, 0.5f)
        assertEquals(row.right.value, control.right.value, 0.5f)
        assertEquals(((name.top + name.bottom) / 2).value, ((control.top + control.bottom) / 2).value, 0.5f)
    }

    @Test
    fun aControlWithoutRoomDropsUnderTheNameAndKeepsTheEnd() {
        show {
            Box(Modifier.width(200.dp).testTag("row")) {
                GlimFieldRow("Where the backups go every night", Modifier.fillMaxWidth()) { Box(Modifier.size(160.dp, 32.dp).testTag("control")) }
            }
        }
        val row = compose.onNodeWithTag("row").getBoundsInRoot()
        val name = compose.onNodeWithText("Where the backups go every night").getBoundsInRoot()
        val control = compose.onNodeWithTag("control").getBoundsInRoot()
        assertEquals((name.bottom + GlimMetrics.space4).value, control.top.value, 0.5f)
        assertEquals(row.right.value, control.right.value, 0.5f)
    }

    @Test
    fun aSwitchRowIsOneSwitchNamedByItsLabel() {
        var on by mutableStateOf(false)
        show { GlimSwitchRow("Update automatically", on, { on = it }, Modifier.width(360.dp)) }
        compose.onNodeWithText("Update automatically").assert(role(Role.Switch)).assertIsOff().performClick()
        assertTrue(on)
        compose.onNodeWithText("Update automatically").assertIsOn()
    }

    @Test
    fun aValueRowShowsItsValueAtTheEnd() {
        show { Box(Modifier.width(360.dp).testTag("row")) { GlimFieldRow("Used", "12 GB", Modifier.fillMaxWidth()) } }
        assertEquals(compose.onNodeWithTag("row").getBoundsInRoot().right.value, compose.onNodeWithText("12 GB").getBoundsInRoot().right.value, 0.5f)
    }

    @Test
    @Config(qualifiers = "w600dp")
    fun theRowsOfAGroupStartTheirControlsOnOneLine() {
        show {
            GlimFieldRowGroup(Modifier.width(480.dp)) {
                GlimFieldRow("Host") { Box(Modifier.fillMaxWidth().height(40.dp).testTag("short")) }
                GlimFieldRow("Where the backups go") { Box(Modifier.fillMaxWidth().height(40.dp).testTag("long")) }
            }
        }
        val short = compose.onNodeWithTag("short").getBoundsInRoot()
        val long = compose.onNodeWithTag("long").getBoundsInRoot()
        val name = compose.onNodeWithText("Where the backups go").getBoundsInRoot()
        assertEquals(long.left.value, short.left.value, 0.5f)
        assertEquals((name.right + GlimMetrics.space6).value, long.left.value, 0.5f)
        assertEquals(8f, (long.top - short.bottom).value, 0.5f)
    }

    @Test
    fun aListRowStandsItsValueInAColumnAtTheEndAndOpensOnAPress() {
        var opened = false
        show {
            Column(Modifier.width(360.dp)) {
                GlimListRow("Photos", glyph = GlimGlyphs.folder, meta = "Every night", value = "12 GB", onClick = { opened = true }, modifier = Modifier.testTag("first"))
                GlimListRow("Music", glyph = GlimGlyphs.folder, value = "800 MB", status = GlimRowStatus("Failed", GlimRowTone.Fail), modifier = Modifier.testTag("second"))
            }
        }
        val first = compose.onNodeWithTag("first").getBoundsInRoot()
        val big = compose.onNodeWithText("12 GB", useUnmergedTree = true).getBoundsInRoot()
        val small = compose.onNodeWithText("800 MB").getBoundsInRoot()
        assertEquals((first.right - GlimMetrics.space4).value, big.right.value, 0.5f)
        assertEquals(big.right.value, small.right.value, 0.5f)
        assertTrue(compose.onNodeWithText("Every night", useUnmergedTree = true).getBoundsInRoot().top >= compose.onNodeWithText("Photos", useUnmergedTree = true).getBoundsInRoot().bottom)
        assertTrue(compose.onNodeWithText("Failed").getBoundsInRoot().right < small.left)
        compose.onNodeWithTag("first").assertHasClickAction().performClick()
        assertTrue(opened)
        compose.onNodeWithTag("second").assertHasNoClickAction()
    }

    @Test
    fun aListRowKeepsAControlOfItsOwnAtTheEnd() {
        var on by mutableStateOf(true)
        show {
            Box(Modifier.width(360.dp).testTag("row")) {
                GlimListRow("Photos", Modifier.fillMaxWidth(), onClick = {}) { GlimSwitch("Photos on", on, { on = it }, hideLabel = true) }
            }
        }
        compose.onNodeWithContentDescription("Photos on").assertIsOn().performClick()
        assertTrue(!on)
        val row = compose.onNodeWithTag("row").getBoundsInRoot()
        assertEquals((row.right - GlimMetrics.space4).value, compose.onNodeWithContentDescription("Photos on").getBoundsInRoot().right.value, 0.5f)
    }

    @Test
    fun aGroupHeadFoldsItsGroupAndSaysHowItsItemsStand() {
        var folded by mutableStateOf(false)
        show { GlimListGroupHead("Nightly", folded, { folded = it }, foldLabel = "Fold Nightly", state = "3 of 4 done") }
        compose.onNodeWithText("Nightly").assertExists()
        compose.onNodeWithText("3 of 4 done").assertExists()
        compose.onNodeWithContentDescription("Fold Nightly").assert(role(Role.Button)).performClick()
        assertTrue(folded)
    }
}
