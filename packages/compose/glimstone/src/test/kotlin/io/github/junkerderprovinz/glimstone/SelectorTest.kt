package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
@OptIn(ExperimentalTestApi::class)
class SelectorTest {
    @get:Rule
    val compose = createComposeRule()

    private val looks = listOf(
        GlimSelectorItem("dark", "Dark", GlimGlyphs.moon),
        GlimSelectorItem("light", "Light", GlimGlyphs.sun),
        GlimSelectorItem("oled", "OLED", enabled = false),
        GlimSelectorItem("system", "Follow the system", GlimGlyphs.themeSystem),
    )

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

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
    fun aSettingsStripIsARadioGroupAndAPressChooses() {
        var selected by mutableStateOf("dark")
        show { GlimSelector(looks, selected, { selected = it }, label = "Look") }
        compose.onNodeWithContentDescription("Look").assertExists()
        compose.onNodeWithText("Dark").assert(role(Role.RadioButton)).assertIsSelected()
        compose.onNodeWithText("Light").assertIsNotSelected().performClick()
        assertEquals("light", selected)
        compose.onNodeWithText("Light").assertIsSelected()
    }

    @Test
    fun theThumbGlidesUnderTheChosenSegment() {
        var selected by mutableStateOf("dark")
        show { GlimSelector(looks, selected, { selected = it }, label = "Look") }
        selected = "system"
        compose.waitForIdle()
        val thumb = compose.onNodeWithTag(GlimSelectorTags.THUMB, useUnmergedTree = true).getBoundsInRoot()
        val segment = compose.onNodeWithText("Follow the system").getBoundsInRoot()
        assertEquals(segment.left.value, thumb.left.value, 0.5f)
        assertEquals(segment.right.value, thumb.right.value, 0.5f)
    }

    @Test
    fun bigSegmentsAreEqualAndSpanTheStrip() {
        show {
            Box(Modifier.width(400.dp)) {
                GlimSelector(looks, "dark", {}, label = "Look", modifier = Modifier.fillMaxWidth().testTag("strip"))
            }
        }
        val strip = compose.onNodeWithTag("strip").getBoundsInRoot()
        val widths = looks.map { compose.onNodeWithText(it.label).getBoundsInRoot().let { b -> b.right - b.left } }
        widths.forEach { assertEquals(widths[0].value, it.value, 0.5f) }
        assertEquals((strip.left + GlimMetrics.space2).value, compose.onNodeWithText("Dark").getBoundsInRoot().left.value, 0.5f)
        assertEquals((strip.right - GlimMetrics.space2).value, compose.onNodeWithText("Follow the system").getBoundsInRoot().right.value, 0.5f)
    }

    @Test
    fun bigSegmentsWithRoomToSpareTakeTheWidestLabel() {
        show { GlimSelector(looks, "dark", {}, label = "Look") }
        val widths = looks.map { compose.onNodeWithText(it.label).getBoundsInRoot().let { b -> b.right - b.left } }
        widths.forEach { assertEquals(widths[0].value, it.value, 0.5f) }
    }

    @Test
    fun smallSegmentsHugTheirLabels() {
        show { GlimSelector(looks, "dark", {}, label = "Look", scale = GlimSelectorScale.Small) }
        val short = compose.onNodeWithText("OLED").getBoundsInRoot()
        val long = compose.onNodeWithText("Follow the system").getBoundsInRoot()
        assertTrue(long.right - long.left > short.right - short.left)
    }

    private val pages = listOf(
        GlimSelectorItem("day", "Day", GlimGlyphs.sun),
        GlimSelectorItem("night", "The whole night", GlimGlyphs.moon),
    )

    private fun segmentWidths() = pages.map { compose.onNodeWithText(it.label).getBoundsInRoot().let { b -> b.right - b.left } }

    @Test
    fun aStripShortOfRoomDropsItsGlyphsBeforeItsWords() {
        var room by mutableStateOf(600.dp)
        show { Box(Modifier.width(room)) { GlimSelector(pages, "day", {}, label = "Time", scale = GlimSelectorScale.Small) } }
        val whole = segmentWidths()
        val glyph = 16.dp + GlimMetrics.space3
        val around = GlimMetrics.space2 * 3
        room = whole[0] + whole[1] + around - 4.dp
        compose.waitForIdle()
        segmentWidths().forEachIndexed { i, width -> assertEquals((whole[i] - glyph).value, width.value, 1f) }
        room = 600.dp
        compose.waitForIdle()
        segmentWidths().forEachIndexed { i, width -> assertEquals(whole[i].value, width.value, 1f) }
    }

    @Test
    fun aStripWhoseWordsDoNotFitAloneSharesTheRoom() {
        var room by mutableStateOf(600.dp)
        show { Box(Modifier.width(room)) { GlimSelector(pages, "day", {}, label = "Time", scale = GlimSelectorScale.Small) } }
        val glyphs = (16.dp + GlimMetrics.space3) * 2
        val whole = segmentWidths()
        room = whole[0] + whole[1] - glyphs
        compose.waitForIdle()
        val (day, night) = segmentWidths()
        assertEquals(day.value, night.value, 1f)
    }

    @Test
    fun bigSegmentsTooWideToPinTakeTheirOwnWidths() {
        var room by mutableStateOf(600.dp)
        show { Box(Modifier.width(room)) { GlimSelector(pages, "day", {}, label = "Time") } }
        val pinned = segmentWidths()
        room = pinned[0] + pinned[1] + GlimMetrics.space2 * 3 - 4.dp
        compose.waitForIdle()
        val (day, night) = segmentWidths()
        assertTrue(day < night)
        assertEquals(pinned[1].value, night.value, 1f)
    }

    @Test
    fun inARadioGroupTheArrowsMoveTheFocusAndSpaceChooses() {
        var selected by mutableStateOf("dark")
        var input: InputModeManager? = null
        show { input = LocalInputModeManager.current; GlimSelector(looks, selected, { selected = it }, label = "Look") }
        focusWithKeys(input, "Dark")
        press("Dark", Key.DirectionRight)
        assertEquals("dark", selected)
        compose.onNodeWithText("Light").assertIsFocused()
        press("Light", Key.DirectionRight)
        compose.onNodeWithText("Follow the system").assertIsFocused()
        press("Follow the system", Key.Spacebar)
        assertEquals("system", selected)
        press("Follow the system", Key.MoveHome)
        compose.onNodeWithText("Dark").assertIsFocused()
        press("Dark", Key.Enter)
        assertEquals("dark", selected)
    }

    @Test
    fun aTabStripChoosesAsTheArrowsMoveAndStepsOverADisabledSegment() {
        var selected by mutableStateOf("light")
        var input: InputModeManager? = null
        show {
            input = LocalInputModeManager.current
            GlimSelector(looks, selected, { selected = it }, label = "Look", activation = GlimActivation.Auto)
        }
        compose.onNodeWithText("Light").assert(role(Role.Tab))
        focusWithKeys(input, "Light")
        press("Light", Key.DirectionRight)
        assertEquals("system", selected)
        compose.onNodeWithText("Follow the system").assertIsFocused()
        press("Follow the system", Key.DirectionRight)
        assertEquals("dark", selected)
        press("Dark", Key.MoveEnd)
        assertEquals("system", selected)
    }

    @Test
    fun rightToLeftMirrorsTheArrowsAndTheThumbFollowsItsSegment() {
        var selected by mutableStateOf("dark")
        var input: InputModeManager? = null
        show {
            input = LocalInputModeManager.current
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                GlimSelector(looks, selected, { selected = it }, label = "Look", activation = GlimActivation.Auto)
            }
        }
        val dark = compose.onNodeWithText("Dark").getBoundsInRoot()
        val light = compose.onNodeWithText("Light").getBoundsInRoot()
        assertTrue(light.left < dark.left)
        focusWithKeys(input, "Dark")
        press("Dark", Key.DirectionLeft)
        assertEquals("light", selected)
        val thumb = compose.onNodeWithTag(GlimSelectorTags.THUMB, useUnmergedTree = true).getBoundsInRoot()
        assertEquals(compose.onNodeWithText("Light").getBoundsInRoot().left.value, thumb.left.value, 0.5f)
        assertNotEquals(dark.left.value, thumb.left.value, 0.5f)
    }

    @Test
    fun inAFieldRowTheStripTakesTheRowsName() {
        show { GlimFieldRow("Look") { GlimSelector(looks, "dark", {}, scale = GlimSelectorScale.Small) } }
        compose.onNodeWithContentDescription("Look").assertExists()
    }
}
