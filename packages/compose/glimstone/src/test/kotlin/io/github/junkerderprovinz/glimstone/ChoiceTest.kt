package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class ChoiceTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(motion: GlimMotion = GlimMotion.Off, content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = motion, content = content) }

    private val tile = SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button)

    @Test
    fun aChoiceTileIsAButtonThatTakesItsWay() {
        var taken = 0
        show { GlimChoice("Only this computer", { taken++ }, sub = "Nothing leaves it", art = GlimPictures.choiceAlone) }
        compose.onNodeWithText("Only this computer").assertExists()
        compose.onNodeWithText("Nothing leaves it").assertExists()
        compose.onNode(tile).performClick()
        assertEquals(1, taken)
    }

    @Test
    fun aChoiceTileWithoutAWayIsDisabled() {
        show { GlimChoice("Connect to my server", null, glyph = GlimGlyphs.save) }
        compose.onNode(tile).assertIsNotEnabled()
    }

    @Test
    fun aSelectedTileSaysSoAsARadioChoice() {
        show {
            GlimChoice("Cloud", {}, selected = true, stacked = true, art = GlimPictures.emptyCloud)
            GlimChoice("Server", {}, selected = false, stacked = true, art = GlimPictures.emptyServer)
        }
        val radio = SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.RadioButton)
        compose.onNode(radio and SemanticsMatcher.keyIsDefined(SemanticsProperties.Selected) and hasText("Cloud")).assertIsSelected()
        compose.onNode(radio and hasText("Server")).assertIsNotSelected()
    }

    @Test
    fun aGridSetsAsManyTilesToALineAsFit() {
        show {
            GlimChoiceGrid(Modifier.width(400.dp)) {
                GlimChoice("Shares", {}, stacked = true, art = GlimPictures.emptyShares)
                GlimChoice("Cloud", {}, stacked = true, art = GlimPictures.emptyCloud, sub = "A longer line that wraps onto a second line")
                GlimChoice("Storage", {}, stacked = true, art = GlimPictures.emptyStorage)
            }
        }
        val shares = compose.onNodeWithText("Shares").getBoundsInRoot()
        val cloud = compose.onNodeWithText("Cloud").getBoundsInRoot()
        val storage = compose.onNodeWithText("Storage").getBoundsInRoot()
        assertEquals(shares.top, cloud.top)
        assertTrue(cloud.left > shares.left)
        assertTrue(storage.top > shares.bottom)
        assertEquals(shares.left, storage.left)
    }

    @Test
    fun everyHousePictureDrawsThroughItsWholeMotion() {
        // The idling parts never stop, so the clock only moves when told to.
        compose.mainClock.autoAdvance = false
        show(GlimMotion.Subtle) {
            for ((name, art) in GlimPictures.byName) GlimArt(art, Modifier.width(48.dp), contentDescription = name)
        }
        repeat(30) { compose.mainClock.advanceTimeBy(100) }
        for (name in GlimPictures.byName.keys) compose.onNodeWithContentDescription(name).assertExists()
    }
}
