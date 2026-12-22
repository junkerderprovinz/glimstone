package io.github.junkerderprovinz.glimstone

import android.content.Context
import androidx.compose.foundation.layout.size
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import com.caverock.androidsvg.SVG
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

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
        assertTrue(markPaint(drawing, dark = false, lit = null).contains("#8A6D00"))
        val lit = markPaint(drawing, dark = true, lit = GlimCoffeeMark)
        assertEquals(setOf("#0D0C22"), Regex("fill=\"(#\\w+)\"").findAll(lit).map { it.groupValues[1] }.toSet())
    }

    @Test
    fun readmeButtonsShareTheLineEvenly() {
        assertEquals(167.dp, readmeWidth(347.dp))
        assertEquals(150.dp, readmeWidth(150.dp))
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
}
