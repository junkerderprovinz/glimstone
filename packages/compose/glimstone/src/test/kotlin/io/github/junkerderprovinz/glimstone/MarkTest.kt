package io.github.junkerderprovinz.glimstone

import android.content.Context
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import com.caverock.androidsvg.SVG
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import kotlin.math.ceil

@RunWith(RobolectricTestRunner::class)
class MarkTest {
    @get:Rule
    val compose = createComposeRule()

    private val mark = GlimBrandMark("test", tile = Color(0xFF0072C6), ink = Color(0xFFFFFFFF))
    private val drawing = """<path fill="var(--mark-ink, light-dark(#0072c6, #0085e7))"/><path style="fill:var(--mark-cut, #000)"/>"""

    @Test
    fun aMarkAtRestKeepsItsOwnColoursForTheTheme() {
        assertEquals("""<path fill="#0072c6"/><path style="fill:#000"/>""", markPaint(drawing, dark = false, lit = null))
        assertEquals("""<path fill="#0085e7"/><path style="fill:#000"/>""", markPaint(drawing, dark = true, lit = null))
    }

    @Test
    fun aLitMarkTurnsInkWithItsCutsInTheTileColour() {
        assertEquals("""<path fill="#FFFFFF"/><path style="fill:#0072C6"/>""", markPaint(drawing, dark = true, lit = mark))
    }

    @Test
    fun everyStorageMarkReadsAtRestAndLitOnBothThemes() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        assertEquals(73, GlimStorageMarks.byName.size)
        for (each in GlimStorageMarks.byName.values) {
            for (dark in listOf(false, true)) {
                for (lit in listOf(null, each)) {
                    val svg = SVG.getFromString(markPaint(each.drawing(context, lit != null), dark, lit))
                    assertTrue(each.name, svg.documentViewBox.width() > 0f)
                }
            }
        }
    }

    @Test
    fun theCoffeeArtworkTakesTheThemesTextAndTheTilesInk() {
        val drawing = GlimCoffeeMark.drawing(ApplicationProvider.getApplicationContext(), lit = false)
        assertTrue(markPaint(drawing, dark = true, lit = null).contains("#F0EEEB"))
        assertTrue(markPaint(drawing, dark = false, lit = null).contains("#FFCC00"))
        val lit = markPaint(drawing, dark = true, lit = GlimCoffeeMark)
        assertEquals(setOf("#0D0C22"), Regex("fill=\"(#\\w+)\"").findAll(lit).map { it.groupValues[1] }.toSet())
    }

    @Test
    fun readmeButtonsShareTheLineEvenly() {
        with(Density(1f)) {
            assertEquals(167, readmeWidth(347))
            assertEquals(150, readmeWidth(150))
        }
    }

    @Test
    fun aLineOfReadmeButtonsNeverOutgrowsItsRoom() {
        for (density in listOf(1f, 1.5f, 2.625f, 3f, 3.5f)) {
            with(Density(density)) {
                val gap = ceil(13.dp.toPx()).toInt()
                for (room in 334.dp.roundToPx()..600.dp.roundToPx()) {
                    val width = readmeWidth(room)
                    val across = (room + gap) / (width + gap)
                    assertTrue("$room px at $density", across >= 2 && across * width + gap * (across - 1) <= room)
                }
            }
        }
    }

    @Test
    fun twoReadmeButtonsStandSideBySideOnAPhone() {
        var density by mutableStateOf(Density(2.625f))
        var room by mutableStateOf(412.dp)
        compose.setContent {
            CompositionLocalProvider(LocalDensity provides density) {
                GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                    Box(Modifier.requiredWidth(room)) {
                        GlimReadmeButtons {
                            for (name in listOf("One", "Two")) {
                                GlimReadmeButton(name, GlimGlyphs.book, rest = Color.White, fill = Color.Blue, ink = Color.White, onClick = {})
                            }
                        }
                    }
                }
            }
        }
        for (d in listOf(2.625f, 3f)) for (r in listOf(412.dp, 380.dp, 379.dp)) {
            density = Density(d)
            room = r
            compose.waitForIdle()
            val tops = listOf("One", "Two").map { compose.onNodeWithText(it).fetchSemanticsNode().positionInRoot.y }
            assertEquals("$r at $d", tops[0], tops[1])
        }
    }

    @Test
    fun aTallMarkFitsInsideTheBoxItIsGiven() {
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                GlimMark(GlimStorageMarks.citrix, Modifier.size(36.dp, 28.dp), contentDescription = "Citrix")
            }
        }
        val bounds = compose.onNodeWithContentDescription("Citrix").getBoundsInRoot()
        assertEquals(28f, (bounds.bottom - bounds.top).value, 0.5f)
        assertTrue((bounds.right - bounds.left).value < 28f)
    }

    @Test
    fun aMarkWithOnlyAHeightStandsInARowAsTallAsItsTallestChild() {
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                Row(Modifier.height(IntrinsicSize.Max)) {
                    GlimMark(GlimStorageMarks.citrix, Modifier.height(26.dp).widthIn(max = 112.dp), contentDescription = "Citrix")
                    Box(Modifier.size(40.dp))
                }
            }
        }
        val bounds = compose.onNodeWithContentDescription("Citrix").getBoundsInRoot()
        assertEquals(26f, (bounds.bottom - bounds.top).value, 0.5f)
    }

    @Test
    fun aMarkWithNoSizeAndNoLimitIsAsTallAsAnIcon() {
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                Box(Modifier.horizontalScroll(rememberScrollState()).verticalScroll(rememberScrollState())) {
                    GlimMark(GlimStorageMarks.citrix, contentDescription = "Citrix")
                }
            }
        }
        val bounds = compose.onNodeWithContentDescription("Citrix").getBoundsInRoot()
        assertEquals(24f, (bounds.bottom - bounds.top).value, 0.5f)
    }
}
