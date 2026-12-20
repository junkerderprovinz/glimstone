package io.github.junkerderprovinz.glimstone

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@Config(qualifiers = "w400dp-h800dp")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class FoldTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    private val expandable = SemanticsMatcher.keyIsDefined(SemanticsActions.Expand)
    private val collapsible = SemanticsMatcher.keyIsDefined(SemanticsActions.Collapse)

    @Test
    fun aFoldOpensAndClosesUnderItsRow() {
        show { GlimFold("Why is my backup slow?") { Text("Big files take a while.") } }
        compose.onNodeWithText("Big files take a while.").assertDoesNotExist()
        compose.onNodeWithText("Why is my backup slow?").assert(expandable).performClick()
        compose.onNodeWithText("Big files take a while.").assertExists()
        compose.onNodeWithText("Why is my backup slow?").assert(collapsible).performClick()
        compose.onNodeWithText("Big files take a while.").assertDoesNotExist()
    }

    @Test
    fun aFoldStartsOpenWhenAskedTo() {
        show { GlimFold("Details", defaultOpen = true) { Text("Inside") } }
        compose.onNodeWithText("Inside").assertExists()
    }

    @Test
    fun aHeldFoldFollowsItsOwner() {
        var open by mutableStateOf(false)
        val asked = mutableListOf<Boolean>()
        show { GlimFold("Details", open = open, onOpenChange = { asked += it }) { Text("Inside") } }
        compose.onNodeWithText("Details").performClick()
        compose.onNodeWithText("Inside").assertDoesNotExist()
        assertEquals(listOf(true), asked)
        open = true
        compose.onNodeWithText("Inside").assertExists()
    }

    @Test
    fun aDisabledFoldStaysShut() {
        show { GlimFold("Details", enabled = false) { Text("Inside") } }
        compose.onNodeWithText("Details").assertIsNotEnabled().performClick()
        compose.onNodeWithText("Inside").assertDoesNotExist()
    }

    @Test
    fun theFoldRowIsAsTallAsAListRow() {
        show { GlimFold("Details", Modifier.testTag("fold")) { Text("Inside") } }
        compose.onNodeWithTag("fold").assertHeightIsEqualTo(41.6.dp)
    }

    @Test
    fun anEmptyStateSaysWhatIsMissingAndHowToGetThere() {
        show {
            GlimEmptyState("No backups yet", art = GlimPictures.emptyBackups, hint = "Add a folder to back it up.") {
                GlimButton("Add a backup", {})
            }
        }
        compose.onNodeWithText("No backups yet").assertExists()
        compose.onNodeWithText("Add a folder to back it up.").assertExists()
        compose.onNodeWithContentDescription("Add a backup").assertExists()
    }

    @Test
    fun anEmptyStateInsideACardKeepsOneHeight() {
        show { GlimEmptyState("Nothing here", Modifier.testTag("empty"), glyph = GlimGlyphs.expand, nested = true) }
        compose.onNodeWithTag("empty").assertHeightIsEqualTo(58.dp)
    }

    @Test
    fun anEmptyStateOnItsOwnStandsOnACard() {
        show { GlimEmptyState("Nothing here", Modifier.testTag("empty"), art = GlimPictures.empty) }
        compose.onNodeWithTag("empty").assertHeightIsAtLeast(96.dp + 48.dp)
    }

    @Test
    fun theTypeStepsFollowTheScale() {
        assertEquals(
            listOf(22.sp, 16.sp, 15.sp, 14.sp, 13.sp, 12.sp),
            GlimTextStep.entries.map { it.style().fontSize },
        )
        assertEquals(GlimType.strong, GlimTextStep.Title.style(GlimType.strong).fontWeight)
        assertTrue(GlimTextStep.Meta.style().letterSpacing.value > 0f)
    }

    @Test
    fun glimTextTakesItsStepAndTheTextColour() {
        show { GlimText("Hello", Modifier.testTag("t"), step = GlimTextStep.Status) }
        compose.onNodeWithTag("t").assertHeightIsAtLeast(22.dp)
        compose.onNodeWithText("Hello").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Text))
    }
}
