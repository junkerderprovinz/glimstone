package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.graphics.vector.PathNode
import androidx.compose.ui.graphics.vector.VectorGroup
import androidx.compose.ui.graphics.vector.VectorPath
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.util.Locale

class EnginesTest {
    @Test
    fun edgeIsTheLookWithoutASetting() {
        assertEquals(GlimLight.Edge, GlimEngines().light)
        assertEquals(listOf(GlimLight.Off, GlimLight.Edge, GlimLight.Glow), GlimLight.offered)
    }

    @Test
    fun edgeGivesARaisedSurfaceALitTopEdgeAndOffTakesItAway() {
        for (dark in listOf(false, true)) {
            val edge = GlimLight.Edge.on(dark).raised.filter { it.inset }
            assertEquals(1, edge.size)
            assertEquals(0f, edge.single().dx)
            assertEquals(1f, edge.single().dy)
            assertTrue(edge.single().color.copy(alpha = 1f).luminance() > 0.9f)
            assertTrue(GlimLight.Off.on(dark).raised.none { it.inset })
            assertTrue(GlimLight.Off.on(dark).control.isEmpty())
        }
    }

    @Test
    fun onlyGlowAndStoneLetTheAccentFillAndAnOnSwitchCatchTheLight() {
        for (l in GlimLight.entries) {
            val lit = l == GlimLight.Glow || l == GlimLight.Stone
            assertEquals(l.name, lit, l.dark.sheen != null)
            assertEquals(l.name, lit, l.dark.sheenOn != null)
            assertEquals(l.name, lit, l.dark.accent.isNotEmpty())
        }
    }

    @Test
    fun aSheetSlidesLongerTheWilderTheMotionAndNotAtAllWithItOff() {
        assertEquals(listOf(0, 160, 300, 460), listOf(GlimMotion.Off, GlimMotion.Subtle, GlimMotion.Wild, GlimMotion.Storm).map { it.sheetDur })
        assertEquals(0f, GlimMotion.Off.skeletonGlow)
        assertEquals(0.6f, GlimMotion.Subtle.skeletonGlow)
    }

    @Test
    fun aWindowStandsHigherThanAMenuAndAMenuHigherThanACard() {
        fun reach(s: List<GlimShadow>) = s.filterNot { it.inset }.maxOf { it.dy + it.blur }
        val dark = GlimLight.Edge.dark
        assertTrue(reach(dark.modal) > reach(dark.float))
        assertTrue(reach(dark.float) > reach(dark.raised))
    }

    @Test
    fun cardsIsTheLayoutWithoutASettingAndCopyKeepsTheOthers() {
        assertEquals(GlimLayout.Cards, GlimEngines().layout)
        assertEquals(listOf(GlimLayout.Cards, GlimLayout.Flat), GlimLayout.entries)
        val flat = GlimEngines().copy(layout = GlimLayout.Flat)
        assertEquals(GlimLight.Edge, flat.light)
    }

    @Test
    fun subtleIsTheDefaultAndSpringsPastItsMarkByUnderOnePerCent() {
        assertEquals(GlimMotion.Subtle, GlimEngines().motion)
        val spring = GlimMotion.Subtle.spring
        val peak = (0..1000).maxOf { spring.transform(it / 1000f) }
        assertTrue(peak > 1f)
        assertTrue(peak < 1.01f)
        assertEquals(1f, spring.transform(1f))
    }

    @Test
    fun wildSwingsFurtherAndOffDoesNotMove() {
        assertTrue(GlimMotion.Wild.spring.transform(0.28f) > 1.05f)
        assertEquals(0, GlimMotion.Off.controlDur)
        assertEquals(0, GlimMotion.Off.shapeDur)
        assertEquals(80, GlimMotion.Subtle.controlDur)
        assertEquals(220, GlimMotion.Subtle.pageDur)
    }

    @Test
    fun ibmPlexSansIsTheHouseFaceShippedWithItsLicenceNotoBehindIt() {
        assertEquals("IBM Plex Sans", GlimType.FAMILY)
        assertEquals("Noto Sans", GlimType.fallback.first())
        assertTrue(File("src/main/res/font/ibm_plex_sans.ttf").exists())
        assertTrue(File("../OFL.txt").readText().contains("SIL Open Font License"))
    }

    @Test
    fun cornersNestAWellTakesTheCardRadiusLessTheGap() {
        assertEquals(6f, GlimShape.Soft.nested)
        assertEquals(18f, GlimShape.Round.nested)
        assertEquals(0f, GlimShape.Square.nested)
        assertEquals(2.dp, GlimFocusRingWidth)
    }
}

class GlyphTest {
    /** The least and greatest coordinate a segment of [nodes] ends on. */
    private fun ends(nodes: List<PathNode>): Pair<Float, Float> {
        var (x, y) = 0f to 0f
        var (startX, startY) = 0f to 0f
        var (far, near) = 0f to 0f
        for (node in nodes) {
            when (node) {
                is PathNode.MoveTo -> { x = node.x; y = node.y; startX = x; startY = y }
                is PathNode.RelativeMoveTo -> { x += node.dx; y += node.dy; startX = x; startY = y }
                is PathNode.LineTo -> { x = node.x; y = node.y }
                is PathNode.RelativeLineTo -> { x += node.dx; y += node.dy }
                is PathNode.HorizontalTo -> x = node.x
                is PathNode.RelativeHorizontalTo -> x += node.dx
                is PathNode.VerticalTo -> y = node.y
                is PathNode.RelativeVerticalTo -> y += node.dy
                is PathNode.CurveTo -> { x = node.x3; y = node.y3 }
                is PathNode.RelativeCurveTo -> { x += node.dx3; y += node.dy3 }
                is PathNode.ReflectiveCurveTo -> { x = node.x2; y = node.y2 }
                is PathNode.RelativeReflectiveCurveTo -> { x += node.dx2; y += node.dy2 }
                is PathNode.QuadTo -> { x = node.x2; y = node.y2 }
                is PathNode.RelativeQuadTo -> { x += node.dx2; y += node.dy2 }
                is PathNode.ReflectiveQuadTo -> { x = node.x; y = node.y }
                is PathNode.RelativeReflectiveQuadTo -> { x += node.dx; y += node.dy }
                is PathNode.ArcTo -> { x = node.arcStartX; y = node.arcStartY }
                is PathNode.RelativeArcTo -> { x += node.arcStartDx; y += node.arcStartDy }
                PathNode.Close -> { x = startX; y = startY }
            }
            near = minOf(near, x, y)
            far = maxOf(far, x, y)
        }
        return near to far
    }

    @Test
    fun everyFilledGlyphStaysInsideItsOwnBox() {
        for (glyph in GlimGlyphs.byName.values) {
            val (x, y, w, h) = glyph.viewBox.split(" ").map(String::toFloat)
            val whole = glyph.vector(GlimGlyphStyle.Filled).root.first() as VectorGroup
            for (path in whole.filterIsInstance<VectorPath>()) {
                val (near, far) = ends(path.pathData)
                assertTrue("${glyph.name} reaches $near", near >= minOf(x, y, 0f) - 0.1f)
                assertTrue("${glyph.name} reaches $far", far <= maxOf(x + w, y + h) + 0.1f)
            }
        }
    }

    @Test
    fun backAndForwardFollowTheReadingDirection() {
        for (style in GlimGlyphStyle.entries) {
            val mirrored = GlimGlyphs.byName.values.filter { it.vector(style).autoMirror }.map { it.name }
            assertEquals(setOf("IconBack", "IconForward"), mirrored.toSet())
        }
    }

    @Test
    fun aGlyphIsDrawnFilledByDefaultInItsOwnBox() {
        assertEquals(GlimGlyphStyle.Filled, GlimEngines().glyphs)
        val eye = GlimGlyphs.eye.vector(GlimGlyphStyle.Filled)
        assertEquals(GlimGlyphs.eye.viewBox.split(" ")[2].toFloat(), eye.viewportWidth)
    }

    @Test
    fun theLineStyleDrawsTheLucideLineOnItsOwnGrid() {
        val eye = GlimGlyphs.eye.vector(GlimGlyphStyle.Line)
        assertEquals(24f, eye.viewportWidth)
        assertEquals(24f, eye.viewportHeight)
    }

    @Test
    fun everyGlyphDrawsInBothStylesAndABrandMarkStaysFilled() {
        for (glyph in GlimGlyphs.byName.values) {
            assertNotNull(glyph.vector(GlimGlyphStyle.Filled))
            assertNotNull(glyph.vector(GlimGlyphStyle.Line))
        }
        val mark = GlimGlyphs.byName.values.first { !it.hasLine }
        assertEquals(mark.vector(GlimGlyphStyle.Filled).viewportWidth, mark.vector(GlimGlyphStyle.Line).viewportWidth)
        assertEquals(214, GlimGlyphs.byName.size)
        assertNull(GlimGlyphs.byName["IconNothing"])
    }
}

class RegionTest {
    private fun l(tag: String): Locale = Locale.forLanguageTag(tag)

    @Test
    fun aPickedRegionWinsOverTheDevice() {
        assertEquals(l("en-US"), regionLocale(l("en-GB"), "US", listOf(l("en-GB"))))
        assertEquals(l("de-CH"), regionLocale(l("de-AT"), "ch", listOf(l("de-DE"))))
    }

    @Test
    fun withoutAPickTheFirstDeviceLanguageInTheAppLanguageThatNamesACountryDecides() {
        assertEquals(l("en-US"), regionLocale(l("en-GB"), "", listOf(l("de-AT"), l("en"), l("en-US"), l("en-AU"))))
    }

    @Test
    fun aDeviceThatNamesNoCountryInTheAppLanguageKeepsTheAppLocale() {
        assertEquals(l("pt-PT"), regionLocale(l("pt-PT"), "", listOf(l("fr-FR"))))
        assertEquals(l("en-GB"), regionLocale(l("en-GB"), "", listOf(l("en"))))
    }

    @Test
    fun bokmalAndNynorskCountAsNorwegian() {
        assertEquals(l("nb-SJ"), regionLocale(l("nb-NO"), "", listOf(l("nn-SJ"))))
    }

    @Test
    fun theRegionKeepsTheScriptOfTheLanguage() {
        assertEquals(l("zh-Hans-TW"), regionLocale(l("zh-Hans-CN"), "TW", emptyList()))
    }

    @Test
    fun pseudoLanguagesPassThroughUntouched() {
        assertEquals(l("en-XA"), regionLocale(l("en-XA"), "US", listOf(l("en-US"))))
    }
}
