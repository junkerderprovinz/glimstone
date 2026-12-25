package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.input.InputModeManager
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class FocusRingTest {
    @get:Rule
    val compose = createComposeRule()

    private var input: InputModeManager? = null

    private fun ringShowsIn(mode: InputMode): Boolean {
        compose.setContent {
            input = LocalInputModeManager.current
            Box(Modifier.testTag("ground").background(Color.Black).padding(8.dp)) {
                Box(Modifier.size(24.dp).glimFocusRing(true, 0f, Color.Red))
            }
        }
        compose.runOnIdle { input?.requestInputMode(mode) }
        compose.runOnIdle { assertEquals(mode, input?.inputMode) }
        val pixels = compose.onNodeWithTag("ground").captureToImage().toPixelMap()
        return (0 until pixels.width).any { x -> (0 until pixels.height).any { y -> pixels[x, y] == Color.Red } }
    }

    @Test
    fun aFocusedControlShowsNoRingUnderAFinger() {
        assertFalse(ringShowsIn(InputMode.Touch))
    }

    @Test
    fun aFocusedControlShowsItsRingWithTheKeys() {
        assertTrue(ringShowsIn(InputMode.Keyboard))
    }
}
