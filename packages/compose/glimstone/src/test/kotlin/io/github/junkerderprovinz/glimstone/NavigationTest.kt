package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.input.InputModeManager
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.test.swipeDown
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@OptIn(ExperimentalTestApi::class)
class NavigationTest {
    @get:Rule
    val compose = createComposeRule()

    private val places = listOf(
        GlimTab("files", "Files", GlimGlyphs.folder),
        GlimTab("jobs", "Jobs", GlimGlyphs.schedules),
        GlimTab("logs", "Logs", GlimGlyphs.log, enabled = false),
        GlimTab("settings", "Settings", GlimGlyphs.gear),
    )

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    // Keys move the focus only in keyboard mode, which a hardware keyboard turns on.
    private fun focusWithKeys(input: InputModeManager?, label: String) {
        compose.runOnIdle { input?.requestInputMode(InputMode.Keyboard) }
        compose.onNodeWithText(label).requestFocus()
        compose.waitForIdle()
        compose.onNodeWithText(label).assertIsFocused()
    }

    private fun press(label: String, key: Key) {
        compose.onNodeWithText(label).performKeyInput { pressKey(key) }
        compose.waitForIdle()
    }

    private fun role(role: Role) = SemanticsMatcher.expectValue(SemanticsProperties.Role, role)

    @Test
    fun eachTabIsATabNamedByItsLabelAndAPressChoosesIt() {
        var selected by mutableStateOf("files")
        show { GlimTabs(places, selected, { selected = it }) }
        compose.onNodeWithText("Files").assert(role(Role.Tab)).assertIsSelected()
        compose.onNodeWithText("Jobs").assertIsNotSelected().performClick()
        assertEquals("jobs", selected)
        compose.onNodeWithText("Jobs").assertIsSelected()
        compose.onNodeWithText("Logs").assertIsNotEnabled()
    }

    @Test
    fun theThumbLiesUnderTheChosenTab() {
        var selected by mutableStateOf("files")
        show { GlimTabs(places, selected, { selected = it }) }
        selected = "settings"
        compose.waitForIdle()
        val thumb = compose.onNodeWithTag(GlimTabTags.THUMB, useUnmergedTree = true).getBoundsInRoot()
        val tab = compose.onNodeWithText("Settings").getBoundsInRoot()
        assertEquals(tab.left.value, thumb.left.value, 0.5f)
        assertEquals(tab.right.value, thumb.right.value, 0.5f)
    }

    @Test
    fun theArrowsChooseTheNextEnabledTabAndWrap() {
        var selected by mutableStateOf("jobs")
        var input: InputModeManager? = null
        show { input = LocalInputModeManager.current; GlimTabs(places, selected, { selected = it }) }
        focusWithKeys(input, "Jobs")
        press("Jobs", Key.DirectionRight)
        assertEquals("settings", selected)
        compose.onNodeWithText("Settings").assertIsFocused()
        press("Settings", Key.DirectionRight)
        assertEquals("files", selected)
        press("Files", Key.DirectionLeft)
        assertEquals("settings", selected)
        press("Settings", Key.MoveHome)
        assertEquals("files", selected)
        press("Files", Key.MoveEnd)
        assertEquals("settings", selected)
    }

    @Test
    fun rightToLeftMirrorsTheArrows() {
        var selected by mutableStateOf("files")
        var input: InputModeManager? = null
        show {
            input = LocalInputModeManager.current
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) { GlimTabs(places, selected, { selected = it }) }
        }
        focusWithKeys(input, "Files")
        press("Files", Key.DirectionLeft)
        assertEquals("jobs", selected)
    }

    @Test
    fun theBottomNavCentresItsPillOnTheChosenPlace() {
        var selected by mutableStateOf("files")
        show { GlimBottomNav(places, selected, { selected = it }) }
        compose.onNodeWithContentDescription("Jobs").assert(role(Role.Tab)).performClick()
        assertEquals("jobs", selected)
        compose.waitForIdle()
        val pill = compose.onNodeWithTag(GlimTabTags.NAV_THUMB, useUnmergedTree = true).getBoundsInRoot()
        val place = compose.onNodeWithContentDescription("Jobs").assertIsSelected().getBoundsInRoot()
        assertEquals(((place.left + place.right) / 2).value, ((pill.left + pill.right) / 2).value, 0.5f)
    }

    @Test
    fun theBottomNavShowsEachPlaceAsItsGlyphAloneNamedByItsLabel() {
        show { GlimBottomNav(places, "files", {}) }
        compose.onNodeWithContentDescription("Jobs").assert(role(Role.Tab))
        compose.onAllNodesWithText("Jobs", useUnmergedTree = true).assertCountEquals(0)
    }

    @Test
    fun theBottomNavIs48Tall() {
        show { GlimBottomNav(places, "files", {}) }
        val place = compose.onNodeWithContentDescription("Files").getBoundsInRoot()
        assertEquals(48f, (place.bottom - place.top).value, 0.5f)
    }

    @Test
    fun theSheetIsNamedByItsTitleAndShowsItInTheNotch() {
        show { GlimSheet(true, "Backups", {}) { Text("Nightly") } }
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Backups")).assertExists()
        compose.onNodeWithContentDescription("Backups").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading))
        compose.onNodeWithText("Nightly").assertExists()
    }

    @Test
    @Config(qualifiers = "w360dp-h800dp")
    fun aSheetWithAPictureAsksItsQuestionUnderThePicture() {
        show {
            GlimSheet(
                true,
                "Delete the backup Photos?",
                {},
                picture = { Box(Modifier.size(40.dp).testTag("backup")) },
                sub = "It frees 12 GB.",
            ) {}
        }
        compose.onNode(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Delete the backup Photos?")).assertExists()
        compose.onAllNodesWithContentDescription("Delete the backup Photos?").assertCountEquals(0)
        val question = compose.onNodeWithText("Delete the backup Photos?")
        question.assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading))
        compose.onNodeWithText("It frees 12 GB.").assertExists()
        val band = compose.onNodeWithTag(GlimSheetTags.PICTURE, useUnmergedTree = true).getBoundsInRoot()
        val panel = compose.onNodeWithTag(GlimSheetTags.PANEL, useUnmergedTree = true).getBoundsInRoot()
        compose.onNodeWithTag("backup", useUnmergedTree = true).assertExists()
        assertEquals(panel.top.value, band.top.value, 0.5f)
        assertEquals(panel.right.value - panel.left.value, band.right.value - band.left.value, 0.5f)
        assert(band.bottom - band.top >= 136.dp)
        assert(band.bottom <= question.getBoundsInRoot().top)
    }

    @Test
    @Config(qualifiers = "w360dp-h470dp")
    fun aSheetOnAShortScreenLeavesThePictureOutAndKeepsTheQuestion() {
        show {
            GlimSheet(true, "Delete the backup Photos?", {}, picture = { Box(Modifier.size(40.dp).testTag("backup")) }) {}
        }
        compose.onNodeWithTag(GlimSheetTags.PICTURE, useUnmergedTree = true).assertDoesNotExist()
        compose.onNodeWithTag("backup", useUnmergedTree = true).assertDoesNotExist()
        compose.onNodeWithText("Delete the backup Photos?").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading))
    }

    @Test
    fun aFootWithAForwardActionOffersCancelAndOtherwiseClose() {
        var actions by mutableStateOf(listOf(GlimSheetAction("Save", { true }, primary = true)))
        var closed = 0
        show { GlimSheet(true, "Backups", { closed++ }, actions = actions) {} }
        compose.onNodeWithContentDescription("Cancel").performClick()
        assertEquals(1, closed)
        actions = listOf(GlimSheetAction("Test", { true }))
        compose.onNodeWithContentDescription("Close").assertExists()
        compose.onNodeWithContentDescription("Cancel").assertDoesNotExist()
        actions = listOf(GlimSheetAction("Done", { true }, wayOut = true))
        compose.onNodeWithContentDescription("Close").assertDoesNotExist()
        actions = emptyList()
        compose.onAllNodesWithContentDescription("Close").assertCountEquals(0)
    }

    @Test
    fun theStartLineAloneStillBringsAWayOut() {
        show { GlimSheet(true, "Backups", {}, start = "Last run at noon") {} }
        compose.onNodeWithText("Last run at noon").assertExists()
        compose.onNodeWithContentDescription("Close").assertExists()
    }

    @Test
    fun anActionThatReturnsFalseKeepsTheSheetOpen() {
        var closed = 0
        var ran = 0
        show {
            GlimSheet(
                true,
                "Backups",
                { closed++ },
                actions = listOf(GlimSheetAction("Check", { ran++; false }), GlimSheetAction("Save", { ran++; true }, primary = true)),
            ) {}
        }
        compose.onNodeWithContentDescription("Check").performClick()
        assertEquals(1 to 0, ran to closed)
        compose.onNodeWithContentDescription("Save").performClick()
        assertEquals(2 to 1, ran to closed)
    }

    @Test
    fun theScrimClosesTheSheet() {
        var closed = 0
        show { GlimSheet(true, "Backups", { closed++ }) {} }
        compose.onNodeWithContentDescription("Dismiss").performSemanticsAction(SemanticsActions.OnClick)
        assertEquals(1, closed)
    }

    @Test
    fun pullingTheHandleDownLetsTheSheetGo() {
        var closed = 0
        show { GlimSheet(true, "Backups", { closed++ }) { Text("Nightly") } }
        compose.onNodeWithTag(GlimSheetTags.HANDLE, useUnmergedTree = true).performTouchInput { swipeDown(centerY, centerY + 900f) }
        assertEquals(1, closed)
    }

    @Test
    fun withMotionOffTheSheetIsInPlaceAtOnceAndGoneOnClose() {
        var open by mutableStateOf(true)
        show { GlimSheet(open, "Backups", { open = false }) { Text("Nightly") } }
        val panel = compose.onNodeWithTag(GlimSheetTags.PANEL).getBoundsInRoot()
        val screen = compose.onNodeWithContentDescription("Dismiss").getBoundsInRoot()
        assertEquals(screen.bottom.value, panel.bottom.value, 0.5f)
        open = false
        compose.onNodeWithTag(GlimSheetTags.PANEL).assertDoesNotExist()
    }
}
