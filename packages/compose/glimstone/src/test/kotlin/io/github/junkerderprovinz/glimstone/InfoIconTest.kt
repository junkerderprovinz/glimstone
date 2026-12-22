package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PixelMap
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(qualifiers = "xxhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class InfoIconTest(private val shape: GlimShape, private val glyphs: GlimGlyphStyle) {
    @get:Rule
    val compose = createComposeRule()

    private fun drawn(): PixelMap {
        compose.setContent {
            GlimStoneTheme(dark = true, shape = shape, glyphs = glyphs) {
                GlimInfoIcon(Modifier.testTag("i"), size = 16.dp, color = Color.Red)
            }
        }
        return compose.onNodeWithTag("i").captureToImage().toPixelMap()
    }

    @Test
    fun itFollowsTheShapeAndTheGlyphStyle() {
        val pixels = drawn()
        val filled = glyphs == GlimGlyphStyle.Filled
        val corner = pixels[0, 0]
        if (shape == GlimShape.Square) assertEquals(Color.Red, corner) else assertNotEquals(Color.Red, corner)
        assertEquals(Color.Red, pixels[1, pixels.height / 2])
        val beside = pixels[pixels.width / 4, pixels.height / 2]
        if (filled) assertEquals(Color.Red, beside) else assertNotEquals(Color.Red, beside)
        val bar = pixels[pixels.width / 2, pixels.height * 9 / 16]
        if (filled) assertNotEquals(Color.Red, bar) else assertEquals(Color.Red, bar)
    }

    companion object {
        @JvmStatic
        @ParameterizedRobolectricTestRunner.Parameters(name = "{0} {1}")
        fun looks() = GlimShape.entries.flatMap { s -> GlimGlyphStyle.entries.map { arrayOf(s, it) } }
    }
}
