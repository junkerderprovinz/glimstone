package io.github.junkerderprovinz.glimstone

import android.provider.Settings
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsOff
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ComponentsTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(motion: GlimMotion = GlimMotion.Off, content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = motion, content = content) }

    @Test
    fun theLabelStaysTheAccessibleNameWhereTheModeShowsOnlyTheGlyph() {
        var mode by mutableStateOf(GlimLabelMode.Text)
        var pressed = 0
        show { GlimButton("Save", { pressed++ }, glyph = GlimGlyphs.save, mode = mode) }
        for ((i, each) in GlimLabelMode.entries.withIndex()) {
            mode = each
            compose.onNodeWithContentDescription("Save").assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button)).performClick()
            assertEquals(each.name, i + 1, pressed)
        }
    }

    @Test
    fun aButtonWithoutAnActionIsDisabled() {
        show { GlimButton("Save", null) }
        compose.onNodeWithContentDescription("Save").assertIsNotEnabled()
    }

    @Test
    fun busyKeepsTheWidthAndTellsAScreenReader() {
        var busy by mutableStateOf(false)
        show { GlimButton("Save", {}, glyph = GlimGlyphs.save, busy = busy, busyLabel = "Saving") }
        val rest = compose.onNodeWithContentDescription("Save").getBoundsInRoot()
        busy = true
        compose.waitForIdle()
        val node = compose.onNodeWithContentDescription("Save").assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Saving"))
        assertEquals(rest.right - rest.left, node.getBoundsInRoot().right - node.getBoundsInRoot().left)
    }

    @Test
    fun theWordsTakeTheirWidthStageAsAFloor() {
        show { GlimButton("Go", {}) }
        val bounds = compose.onNodeWithContentDescription("Go").getBoundsInRoot()
        assertTrue(bounds.right - bounds.left >= GlimMetrics.btnWXs)
        assertEquals(GlimMetrics.btnWSm, glimStageWidth("Einstellungen", glyph = false))
        assertEquals(GlimMetrics.btnWSm, glimStageWidth("設定を保存", glyph = true))
    }

    @Test
    fun theSwitchFlipsAndItsKnobKeeps3dpOfTrackAtTheEndItRestsOn() {
        var on by mutableStateOf(false)
        show { GlimSwitch("Backups", on, { on = it }) }
        fun inset(): Pair<Float, Float> {
            val track = compose.onNodeWithTag(GlimSwitchTags.TRACK, useUnmergedTree = true).getBoundsInRoot()
            val knob = compose.onNodeWithTag(GlimSwitchTags.KNOB, useUnmergedTree = true).getBoundsInRoot()
            return (knob.left - track.left).value to (track.right - knob.right).value
        }
        compose.onNodeWithText("Backups").assertIsOff()
        assertEquals(3f, inset().first, 0.5f)
        compose.onNodeWithText("Backups").performClick()
        compose.onNodeWithText("Backups").assertIsOn()
        assertEquals(3f, inset().second, 0.5f)
    }

    @Test
    fun aSwitchWithoutAnActionIsDisabledAndAHiddenLabelStaysItsName() {
        show { GlimSwitch("Backups", true, null, hideLabel = true) }
        compose.onNodeWithContentDescription("Backups").assertIsNotEnabled().assertIsOn()
    }

    @Test
    fun aComposableReadsTheEnginesOfItsTheme() {
        var seen: GlimEngines? = null
        compose.setContent { GlimStoneTheme(dark = true, glyphs = GlimGlyphStyle.Line, layout = GlimLayout.Flat) { seen = GlimTheme.engines; GlimGlyph(GlimGlyphs.eye) } }
        compose.waitForIdle()
        assertEquals(GlimGlyphStyle.Line, seen?.glyphs)
        assertEquals(GlimLayout.Flat, seen?.layout)
    }

    @Test
    fun animationsTurnedOffStillEveryLevelButStorm() {
        Settings.Global.putFloat(ApplicationProvider.getApplicationContext<android.content.Context>().contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
        var level by mutableStateOf(GlimMotion.Subtle)
        var seen: GlimMotion? = null
        compose.setContent { GlimStoneTheme(dark = true, motion = level) { seen = GlimTheme.motion } }
        for (each in GlimMotion.entries) {
            level = each
            compose.waitForIdle()
            assertEquals(each.name, if (each == GlimMotion.Storm) GlimMotion.Storm else GlimMotion.Off, seen)
        }
    }
}
