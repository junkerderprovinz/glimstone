package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.click
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.performClick
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class TourTest {
    @get:Rule
    val compose = createComposeRule()

    private val steps = listOf(
        GlimTourStep("Your vaults", "Every backup you keep lives here."),
        GlimTourStep("Back up now", "One press starts a backup at once."),
        GlimTourStep("Settings", "The plan and the places live here."),
    )

    @Test
    fun theHoleStandsOffItsTargetAndKeepsItsCorner() {
        val hole = glimTourHole(Rect(100f, 200f, 300f, 260f), corner = 8f, gap = 6f)
        assertEquals(Rect(94f, 194f, 306f, 266f), hole.rect)
        assertEquals(14f, hole.corner)
    }

    @Test
    fun theStepStandsBelowItsTargetWhereItFits() {
        val at = glimTourPlace(Rect(50f, 100f, 150f, 140f), Size(400f, 800f), Size(300f, 200f), gap = 10f, margin = 8f)
        assertEquals(150f, at.y)
        assertEquals(8f, at.x)
    }

    @Test
    fun theStepGoesAboveATargetNearTheFoot() {
        val at = glimTourPlace(Rect(250f, 700f, 350f, 740f), Size(400f, 800f), Size(300f, 200f), gap = 10f, margin = 8f)
        assertEquals(490f, at.y)
        assertEquals(92f, at.x)
    }

    @Test
    fun aStepWithoutATargetStandsInTheMiddle() {
        val at = glimTourPlace(null, Size(400f, 800f), Size(300f, 200f), gap = 10f, margin = 8f)
        assertEquals(50f, at.x)
        assertEquals(300f, at.y)
    }

    @Test
    fun theTourWalksForwardAndBackAndCloses() {
        var closed = 0
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off, words = GlimWords.of("en")) {
                GlimTour(rememberGlimTourState(), steps, open = true, onClose = { closed++ })
            }
        }
        compose.onNodeWithContentDescription("Your vaults").assertExists()
        compose.onNodeWithText("Every backup you keep lives here.").assertExists()
        compose.onNodeWithContentDescription("1 of 3").assertExists()
        compose.onNodeWithContentDescription("Back").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("Back up now").assertExists()
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithContentDescription("Your vaults").assertExists()
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("3 of 3").assertExists()
        compose.onNodeWithContentDescription("Close").performClick()
        assertEquals(1, closed)
    }

    private fun walk(steps: List<GlimTourStep>, onStep: (Int) -> Unit = {}, onClose: () -> Unit = {}) = compose.setContent {
        GlimStoneTheme(dark = true, motion = GlimMotion.Off, words = GlimWords.of("en")) {
            GlimTour(rememberGlimTourState(), steps, open = true, onClose = onClose, onStep = onStep)
        }
    }

    @Test
    fun everyStepButTheLastCanSkipTheTour() {
        var closed = 0
        walk(steps, onClose = { closed++ })
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onAllNodesWithContentDescription("Skip").assertCountEquals(0)
        compose.onNodeWithContentDescription("Back").performClick()
        compose.onNodeWithContentDescription("Skip").performClick()
        assertEquals(1, closed)
    }

    @Test
    fun aStepsOwnActionDoesItsWorkAndKeepsTheStep() {
        var done = 0
        walk(listOf(steps[0], GlimTourStep("Open a vault", "Press it to see what it holds.", action = GlimTourAction("Open") { done++ }), steps[2]))
        compose.onAllNodesWithContentDescription("Open").assertCountEquals(0)
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("Open").performClick()
        assertEquals(1, done)
        compose.onNodeWithContentDescription("Open a vault").assertExists()
    }

    @Test
    fun theTourReportsEachStepItWalksTo() {
        val seen = mutableListOf<Int>()
        walk(steps, onStep = { seen += it })
        compose.onNodeWithContentDescription("Next").performClick()
        compose.onNodeWithContentDescription("Back").performClick()
        compose.waitForIdle()
        assertEquals(listOf(0, 1, 0), seen)
    }

    @Test
    fun aPressOnThePartAStepPointsAtDoesTheStepsAction() {
        var done = 0
        val tour = GlimTourState()
        tour.targets["vault"] = Rect(40f, 40f, 240f, 120f) to 0.dp
        val step = GlimTourStep("Open a vault", "Press it to see what it holds.", target = "vault", action = GlimTourAction("Open") { done++ })
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off, words = GlimWords.of("en")) {
                TourLayer(tour, listOf(step), 0, {}, {})
            }
        }
        compose.onRoot().performTouchInput { click(Offset(10f, 10f)) }
        assertEquals(0, done)
        compose.onRoot().performTouchInput { click(Offset(140f, 80f)) }
        assertEquals(1, done)
    }
}
