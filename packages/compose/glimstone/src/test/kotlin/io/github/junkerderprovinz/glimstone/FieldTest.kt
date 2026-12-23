package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.foundation.text.input.setTextAndPlaceCursorAtEnd
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.requestFocus
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class FieldTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) =
        compose.setContent { GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content) }

    @Test
    fun theLabelNamesTheFieldAndTypingReachesTheValue() {
        val state = TextFieldState()
        show { GlimTextField(state, "Name") }
        compose.onNodeWithContentDescription("Name").assert(hasSetTextAction()).performTextInput("Home")
        assertEquals("Home", state.text.toString())
    }

    @Test
    fun thePlaceholderStandsOnlyInAnEmptyField() {
        val state = TextFieldState()
        show { GlimTextField(state, "Name", placeholder = "Such as Home") }
        compose.onNodeWithText("Such as Home").assertExists()
        state.setTextAndPlaceCursorAtEnd("Home")
        compose.onNodeWithText("Such as Home").assertDoesNotExist()
    }

    @Test
    fun anErrorStandsUnderTheFieldUntilItIsFixed() {
        var error by mutableStateOf<String?>("Too short")
        show { GlimTextField(TextFieldState("a"), "Name", error = error) }
        compose.onNodeWithText("Too short").assertExists()
        compose.onNodeWithContentDescription("Name").assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "Too short"))
        error = null
        compose.onNodeWithText("Too short").assertDoesNotExist()
    }

    @Test
    fun aDisabledFieldTakesNoText() {
        show { GlimTextField(TextFieldState(), "Name", enabled = false) }
        compose.onNodeWithContentDescription("Name").assertIsNotEnabled()
    }

    private fun groundWithTheKeys(dark: Boolean, card: Color): Color {
        compose.setContent {
            GlimStoneTheme(dark = dark, motion = GlimMotion.Off) { Box(Modifier.background(card)) { GlimTextField(TextFieldState(), "Name") } }
        }
        return compose.onNodeWithContentDescription("Name").requestFocus().captureToImage().toPixelMap().let { it[it.width * 3 / 4, it.height / 2] }
    }

    @Test
    fun aFieldWithTheKeysTakesTheAccentWashOnAWhiteCard() {
        assertEquals(Color(0xFFFFF7DF), groundWithTheKeys(dark = false, card = Color.White))
    }

    @Test
    fun aFieldWithTheKeysTakesItsBrightestStepInTheDark() {
        assertEquals(Color(0xFF212121), groundWithTheKeys(dark = true, card = Color.Black))
    }
}
