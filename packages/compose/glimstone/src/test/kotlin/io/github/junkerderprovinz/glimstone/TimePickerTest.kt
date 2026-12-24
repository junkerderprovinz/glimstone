package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHasNoClickAction
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.test.swipe
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "de-w360dp-h800dp")
class TimePickerTest {
    @get:Rule
    val compose = createComposeRule()

    private var time by mutableStateOf(2 * 60 + 30)
    private val handed = mutableListOf<Int>()

    private fun show(motion: GlimMotion = GlimMotion.Off, content: @Composable () -> Unit) = compose.setContent {
        GlimStoneTheme(dark = true, motion = motion) { Box(Modifier.padding(40.dp)) { content() } }
    }

    @Composable
    private fun Picker(minuteStep: Int = 1, enabled: Boolean = true) =
        GlimTimePicker(time, { time = it; handed += it }, label = "Beginn", minuteStep = minuteStep, enabled = enabled)

    private fun named(name: String) = compose.onNodeWithContentDescription(name)

    private fun open() = named("Beginn").performClick()

    private fun SemanticsNodeInteraction.stands(at: String) = assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, at))

    private fun SemanticsNodeInteraction.set(value: Float) = performSemanticsAction(SemanticsActions.SetProgress) { it(value) }

    // A press so many rows under the band, or over it.
    private fun SemanticsNodeInteraction.pressRow(by: Int) = performTouchInput { click(Offset(centerX, centerY + by * height / 5f)) }

    @Test
    fun theFieldSaysItsNameAndTheTime() {
        show { GlimFieldRow("Beginn") { GlimTimePicker(time, {}) } }
        named("Beginn").stands("02:30")
    }

    @Test
    fun onAPhoneAPressOpensAWheelForTheHoursAndOneForTheMinutes() {
        show { Picker() }
        open()
        compose.onNodeWithTag(GlimSheetTags.PANEL).assert(SemanticsMatcher.expectValue(SemanticsProperties.PaneTitle, "Beginn"))
        named("Stunden").stands("02").assert(SemanticsMatcher.expectValue(SemanticsProperties.ProgressBarRangeInfo, ProgressBarRangeInfo(2f, 0f..23f, 22)))
        named("Minuten").stands("30").assert(SemanticsMatcher.expectValue(SemanticsProperties.ProgressBarRangeInfo, ProgressBarRangeInfo(30f, 0f..59f, 58)))
    }

    @Test
    fun aScreenReaderSetsAWheelWithoutTheGesture() {
        show { Picker() }
        open()
        named("Stunden").set(17f).stands("17")
        named("Minuten").set(4f).stands("04")
        assertTrue(handed.isEmpty())
        named("Übernehmen").performClick()
        assertEquals(listOf(17 * 60 + 4), handed)
        named("Stunden").assertDoesNotExist()
        named("Beginn").stands("17:04")
    }

    @Test
    fun cancelLeavesTheTimeAloneAndTheNextOpeningStartsFromIt() {
        show { Picker() }
        open()
        named("Stunden").set(17f)
        named("Abbrechen").performClick()
        assertTrue(handed.isEmpty())
        open()
        named("Stunden").stands("02")
    }

    @Test
    fun applyingAnUntouchedTimeHandsNothingOut() {
        show { Picker() }
        open()
        named("Übernehmen").performClick()
        assertTrue(handed.isEmpty())
    }

    @Test
    fun aPressOnANumberBesideTheBandTurnsTheWheelToIt() {
        show(GlimMotion.Subtle) { Picker() }
        open()
        named("Stunden").pressRow(1)
        named("Stunden").stands("03")
        named("Stunden").pressRow(-2)
        named("Stunden").stands("01")
    }

    @Test
    fun aSwipeTurnsAWheelOverItsEndAndItRestsOnARow() {
        show(GlimMotion.Subtle) { Picker() }
        open()
        named("Stunden").performTouchInput { swipe(center, Offset(centerX, centerY + height * 0.7f), 1500) }
        compose.waitForIdle()
        val stood = named("Stunden").fetchSemanticsNode().config[SemanticsProperties.StateDescription].toInt()
        assertTrue("$stood", stood in 21..23)
    }

    @Test
    fun theArrowsStepAWheelRoundTheClock() {
        show { Picker() }
        open()
        named("Stunden").requestFocus().performKeyInput { repeat(3) { pressKey(Key.DirectionUp) } }
        named("Stunden").stands("23")
        named("Stunden").performKeyInput { pressKey(Key.DirectionDown) }
        named("Stunden").stands("00")
    }

    @Test
    fun theMinutesKeepToTheirStep() {
        show { Picker(minuteStep = 15) }
        open()
        named("Minuten").pressRow(1)
        named("Minuten").stands("45")
        named("Minuten").set(10f).stands("15")
    }

    @Test
    fun theHoursStandLeftOfTheMinutesInEveryLanguage() {
        show { CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) { Picker() } }
        open()
        assertTrue(named("Stunden").getBoundsInRoot().left < named("Minuten").getBoundsInRoot().left)
    }

    @Test
    fun theRowsGrowWithTheFontSize() {
        RuntimeEnvironment.setFontScale(3f)
        show { Picker() }
        open()
        assertTrue(named("Stunden").getBoundsInRoot().let { it.bottom - it.top } > 240.dp)
    }

    @Test
    fun aDisabledFieldOpensNothing() {
        show { Picker(enabled = false) }
        named("Beginn").assertIsNotEnabled()
    }

    @Test
    @Config(qualifiers = "de-w800dp-h1200dp")
    fun aWideWindowOpensTheClockFace() {
        show { Picker() }
        open()
        compose.onNodeWithTag(GlimSheetTags.PANEL).assertDoesNotExist()
        compose.onNodeWithTag(GlimTimePickerTags.FACE).assertHasNoClickAction()
        named("Stunden").stands("02").set(9f)
        assertEquals(listOf(9 * 60 + 30), handed)
    }

    @Test
    @Config(qualifiers = "de-w800dp-h1200dp")
    fun theHandPicksTheHourAndThenTheMinute() {
        show { Picker() }
        open()
        val face = compose.onNodeWithTag(GlimTimePickerTags.FACE)
        face.performTouchInput { click(Offset(centerX + width * 0.4f, centerY)) }
        named("Beginn").stands("03:30")
        face.performTouchInput { click(Offset(centerX, centerY - height * 0.4f)) }
        named("Beginn").stands("03:00")
        face.assertDoesNotExist()
        assertEquals(listOf(3 * 60 + 30, 3 * 60), handed)
    }
}
