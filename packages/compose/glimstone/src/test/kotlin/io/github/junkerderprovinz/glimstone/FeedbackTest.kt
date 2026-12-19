package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.input.InputModeManager
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performKeyInput
import androidx.compose.ui.test.performMouseInput
import androidx.compose.ui.test.pressKey
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import kotlin.math.abs

@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "w800dp-h1000dp")
class FeedbackTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(motion: GlimMotion = GlimMotion.Off, content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = motion, content = content) }

    private fun close(a: Float, b: Float, within: Float = 1f) = assertTrue("$a is not near $b", abs(a - b) <= within)

    @Test
    fun eachNoticeToneLiesOnItsQuietWash() {
        val c = GlimColors.Dark
        assertEquals(c.statusNeutralBg, c.noticeGround(GlimNoticeTone.Neutral))
        assertEquals(c.statusOkBgSoft, c.noticeGround(GlimNoticeTone.Ok))
        assertEquals(c.statusWarnBgSoft, c.noticeGround(GlimNoticeTone.Warn))
        assertEquals(c.statusFailBgSoft, c.noticeGround(GlimNoticeTone.Fail))
    }

    @Test
    fun aNoticeWithoutOnDismissHasNoCross() {
        show { GlimNotice("No sign-in password is set.") }
        compose.onNodeWithText("No sign-in password is set.").assertExists()
        compose.onNodeWithContentDescription("Dismiss notice").assertDoesNotExist()
    }

    @Test
    fun theCrossEndsTheFirstLine() {
        show {
            GlimNotice(
                "This token is shown once. Copy it now, it cannot be shown again after you leave this page.",
                Modifier.width(320.dp),
                onDismiss = {},
            )
        }
        val words = compose.onNodeWithText("This token", substring = true).getBoundsInRoot()
        val cross = compose.onNodeWithContentDescription("Dismiss notice").getBoundsInRoot()
        assertTrue(cross.left >= words.right)
        close(((cross.top + cross.bottom) / 2).value, (words.top + 10.dp).value)
        close((cross.bottom - cross.top).value, 24f)
    }

    @Test
    fun aDismissedNoticeFoldsBeforeItGoes() {
        var gone = 0
        show(GlimMotion.Subtle) { GlimNotice("Saved for later.", onDismiss = { gone++ }) }
        compose.mainClock.autoAdvance = false
        compose.onNodeWithContentDescription("Dismiss notice").performClick()
        compose.mainClock.advanceTimeBy(40)
        assertEquals(0, gone)
        compose.mainClock.advanceTimeBy(GlimMotion.Subtle.contentDur + 100L)
        assertEquals(1, gone)
    }

    @Test
    fun withMotionOffTheCrossDismissesAtOnce() {
        var gone = 0
        show { GlimNotice("Saved for later.", tone = GlimNoticeTone.Ok, onDismiss = { gone++ }) }
        compose.onNodeWithContentDescription("Dismiss notice").performClick()
        compose.waitForIdle()
        assertEquals(1, gone)
    }

    private var input: InputModeManager? = null

    private fun host(motion: GlimMotion = GlimMotion.Off): GlimToastState {
        val state = GlimToastState()
        show(motion) {
            input = LocalInputModeManager.current
            Box(Modifier.fillMaxSize()) { GlimToastHost(state) }
        }
        return state
    }

    @Test
    fun aToastLeavesAfterFourSeconds() {
        val state = host()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { state.show("Backup saved") }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(3800)
        compose.onNodeWithText("Backup saved").assertExists()
        compose.mainClock.advanceTimeBy(400)
        compose.onNodeWithText("Backup saved").assertDoesNotExist()
    }

    @Test
    fun aToastWithAnActionStaysUntilItIsPressed() {
        val state = host()
        var undone = 0
        compose.runOnIdle { state.show("Row deleted", action = GlimToastAction("Undo") { undone++ }) }
        compose.mainClock.advanceTimeBy(10_000)
        compose.onNodeWithText("Row deleted").assertExists()
        compose.onNodeWithContentDescription("Undo").performClick()
        compose.waitForIdle()
        assertEquals(1, undone)
        compose.onNodeWithText("Row deleted").assertDoesNotExist()
    }

    @Test
    fun hoverKeepsTheTimeThatIsLeft() {
        val state = host()
        compose.mainClock.autoAdvance = false
        compose.runOnIdle { state.show("Copied to the clipboard") }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(3000)
        compose.onNodeWithText("Copied to the clipboard").performMouseInput { enter(center) }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(10_000)
        compose.onNodeWithText("Copied to the clipboard").assertExists()
        compose.onNodeWithText("Copied to the clipboard").performMouseInput { exit() }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(600)
        compose.onNodeWithText("Copied to the clipboard").assertExists()
        compose.mainClock.advanceTimeBy(800)
        compose.onNodeWithText("Copied to the clipboard").assertDoesNotExist()
    }

    @Test
    fun onlyTheDismissedToastLeaves() {
        val state = host()
        compose.runOnIdle {
            state.show("First", action = GlimToastAction("Open") {})
            state.show("Second", action = GlimToastAction("Open") {})
        }
        compose.onAllNodesWithContentDescription("Dismiss")[1].performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Second").assertDoesNotExist()
        compose.onNodeWithText("First").assertExists()
    }

    @Test
    fun escapeDismissesTheToastThatHasFocus() {
        val state = host()
        compose.runOnIdle { state.show("Synced", action = GlimToastAction("Open") {}) }
        // Keys reach a control only in keyboard mode, which a hardware keyboard turns on.
        compose.runOnIdle { input?.requestInputMode(InputMode.Keyboard) }
        compose.onNodeWithContentDescription("Dismiss").requestFocus().performKeyInput { pressKey(Key.Escape) }
        compose.waitForIdle()
        compose.onNodeWithText("Synced").assertDoesNotExist()
    }

    @Test
    fun atMostFourToastsStand() {
        val state = host()
        compose.runOnIdle { for (i in 1..6) state.show("Toast $i", action = GlimToastAction("Open") {}) }
        compose.onAllNodesWithText("Toast", substring = true).assertCountEquals(4)
        compose.onNodeWithText("Toast 1").assertDoesNotExist()
        compose.onNodeWithText("Toast 6").assertExists()
    }

    @Test
    fun aFailureInterruptsAndEveryOtherToastWaits() {
        val state = host()
        compose.runOnIdle { state.show("Copy failed", GlimToastSeverity.Fail, title = "Backup") }
        val assertive = SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Assertive)
        compose.onNode(assertive and hasContentDescription("Backup. Copy failed")).assertExists()
        compose.runOnIdle { state.show("Saved") }
        val polite = SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite)
        compose.onNode(polite and hasContentDescription("Saved")).assertExists()
    }

    @Test
    fun theOlderToastsShowTheirEdgeBehindTheNewest() {
        val state = host()
        compose.runOnIdle { for (name in listOf("Success", "Warning", "Failure")) state.show(name, action = GlimToastAction("Open") {}) }
        compose.waitForIdle()
        val top = { name: String -> compose.onNodeWithText(name).getBoundsInRoot().top.value }
        close(top("Failure") - top("Warning"), 8f)
        close(top("Failure") - top("Success"), 16f)
    }

    @Test
    fun aNarrowWindowShowsTheNewestTwoAcrossItsWidth() {
        val state = GlimToastState()
        show { Box(Modifier.width(400.dp)) { GlimToastHost(state) } }
        compose.runOnIdle { for (name in listOf("Older", "Old", "New")) state.show(name, action = GlimToastAction("Open") {}) }
        compose.onNodeWithText("Older").assertDoesNotExist()
        compose.onNodeWithText("Old").assertExists()
        val card = compose.onNodeWithText("New").getBoundsInRoot()
        close(card.left.value, (8 + 14 + 16 + 10).toFloat())
    }

    @Test
    fun aProgressBarSaysItsValue() {
        show { GlimProgressBar(0.4f, "Copying photos", valueText = "1.2 GB of 3 GB") }
        compose.onNodeWithContentDescription("Copying photos")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ProgressBarRangeInfo, ProgressBarRangeInfo(0.4f, 0f..1f)))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "1.2 GB of 3 GB"))
    }

    @Test
    fun aProgressBarWithoutAValueRunsIndeterminate() {
        show(GlimMotion.Subtle) { GlimProgressBar(null, "Reading the folder") }
        compose.mainClock.autoAdvance = false
        compose.mainClock.advanceTimeBy(100)
        compose.onNodeWithContentDescription("Reading the folder")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.ProgressBarRangeInfo, ProgressBarRangeInfo.Indeterminate))
    }

    @Test
    fun pausedDoneAndFailedStandStill() {
        assertTrue(progressRuns(0.5f, paused = false, failed = false))
        assertFalse(progressRuns(0.5f, paused = true, failed = false))
        assertFalse(progressRuns(0.5f, paused = false, failed = true))
        assertFalse(progressRuns(1f, paused = false, failed = false))
        val c = GlimColors.Dark
        assertEquals(c.accent, c.progressFill(paused = false, failed = false))
        assertEquals(c.statusNeutralSolid, c.progressFill(paused = true, failed = false))
        assertEquals(c.statusFailSolid, c.progressFill(paused = true, failed = true))
    }

    @Test
    fun theRingWaitsBeforeItShows() {
        show(GlimMotion.Subtle) { GlimBusyRing(label = "Loading backups") }
        compose.mainClock.autoAdvance = false
        compose.mainClock.advanceTimeBy(100)
        compose.onNodeWithContentDescription("Loading backups").assertDoesNotExist()
        compose.mainClock.advanceTimeBy(GLIM_BUSY_DELAY.toLong())
        compose.onNode(hasContentDescription("Loading backups") and SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, LiveRegionMode.Polite))
            .assertExists()
    }

    @Test
    fun theRingTurnsWithTheMotionEngine() {
        assertEquals(2400, GlimMotion.Subtle.spinDur)
        assertEquals(1500, GlimMotion.Wild.spinDur)
        assertEquals(900, GlimMotion.Storm.spinDur)
        assertEquals(0f, GlimMotion.Off.skeletonGlow)
    }

    @Test
    fun aSkeletonRowHoldsTheRowsPlaceFromTheStart() {
        show { GlimSkeletonRow(Modifier.testTag("row"), value = true, actions = 2) }
        compose.onNodeWithTag("row").assertHeightIsEqualTo(41.6.dp)
    }
}
