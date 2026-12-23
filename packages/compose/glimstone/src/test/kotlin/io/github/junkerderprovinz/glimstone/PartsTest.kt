package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertHeightIsEqualTo
import androidx.compose.ui.test.assertWidthIsEqualTo
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class PartsTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    @Test
    fun theKeyButtonStandsOneStepAboveTheOrdinaryOne() {
        show {
            Column {
                GlimButton("Cancel", {}, Modifier.testTag("normal"))
                GlimButton("Back up now", {}, Modifier.testTag("key"), tone = GlimTone.Accent, size = GlimButtonSize.Key)
            }
        }
        compose.onNodeWithTag("normal").assertHeightIsEqualTo(32.dp)
        compose.onNodeWithTag("key").assertHeightIsEqualTo(40.dp)
    }

    @Test
    fun aKeyButtonWithItsGlyphAloneIsASquare() {
        show { GlimButton("Delete", {}, Modifier.testTag("key"), glyph = GlimGlyphs.trash, mode = GlimLabelMode.Glyph, size = GlimButtonSize.Key) }
        compose.onNodeWithTag("key").assertWidthIsEqualTo(40.dp).assertHeightIsEqualTo(40.dp)
    }

    @Test
    fun eachBadgeSizePinsItsHeight() {
        show {
            Column {
                GlimBadge("New", Modifier.testTag("small"), size = GlimBadgeSize.Small)
                GlimBadge("Open", Modifier.testTag("medium"), tone = GlimBadgeTone.Warn)
                GlimBadge("12", Modifier.testTag("large"), tone = GlimBadgeTone.Active, size = GlimBadgeSize.Large)
            }
        }
        compose.onNodeWithTag("small").assertHeightIsEqualTo(18.dp)
        compose.onNodeWithTag("medium").assertHeightIsEqualTo(20.dp)
        compose.onNodeWithTag("large").assertHeightIsEqualTo(24.dp)
        compose.onNodeWithText("Open").assertExists()
    }

    @Test
    fun theStatusDotIsSixDpAndSilent() {
        show { Box(Modifier.testTag("dot")) { GlimStatusDot(GlimRowTone.Fail) } }
        compose.onNodeWithTag("dot").assertWidthIsEqualTo(6.dp).assertHeightIsEqualTo(6.dp)
    }

    @Test
    fun aTitledCardCarriesItsNameInTheNotchAsAHeading() {
        show {
            Box(Modifier.padding(top = 20.dp)) {
                GlimCard(title = "Storage") { Box(Modifier.size(10.dp).testTag("body")) }
            }
        }
        compose.onNodeWithContentDescription("Storage")
            .assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading))
        // The notch straddles the top edge, and the content starts a gap under it.
        val notch = compose.onNodeWithContentDescription("Storage").getBoundsInRoot()
        assertEquals(20f - 11f, notch.top.value, 0.5f)
        assertEquals(20f, notch.left.value, 0.5f)
        assertEquals(20f + 20f + 16f, compose.onNodeWithTag("body").getBoundsInRoot().top.value, 0.5f)
    }

    @Test
    fun aCardWithoutATitleKeepsItsOwnPadding() {
        show { GlimCard { Box(Modifier.size(10.dp).testTag("body")) } }
        assertEquals(20f, compose.onNodeWithTag("body").getBoundsInRoot().top.value, 0.5f)
    }

    @Test
    fun theCardsActionSitsAcrossTheTopEdgeAtTheEnd() {
        show {
            Box(Modifier.padding(top = 20.dp).size(300.dp, 200.dp)) {
                GlimCard(Modifier.fillMaxWidth(), title = "Storage", action = { Box(Modifier.size(28.dp).testTag("action")) }) { }
            }
        }
        val action = compose.onNodeWithTag("action").getBoundsInRoot()
        assertEquals(20f - 14f, action.top.value, 0.5f)
        assertEquals(300f - 16f, action.right.value, 0.5f)
    }

    @Test
    fun aSettingsTileShowsItsSublineAndBadge() {
        show {
            GlimSettingsTiles(
                listOf(GlimSettingsPage("sync", "Sync", GlimGlyphs.sync, sub = "Every night at two", badge = "Open", badgeTone = GlimBadgeTone.Warn)),
                GlimSettingsPage("info", "Info", GlimGlyphs.info),
                onOpen = {},
            )
        }
        compose.onNodeWithText("Every night at two", useUnmergedTree = true).assertExists()
        compose.onNodeWithText("Open", useUnmergedTree = true).assertExists()
    }
}
