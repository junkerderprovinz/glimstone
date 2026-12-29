package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.ColorSpaces
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ArtTest {
    private val box = floatArrayOf(0f, 0f, 200f, 100f)
    private val calm = GlimMotion.Subtle
    private val dur = calm.artDur.toFloat()

    private fun pose(node: ArtNode, t: Float, motion: GlimMotion = calm, small: Boolean = false) =
        artPose(node, box, t, motion, small)

    @Test
    fun aPopStartsSmallAndUnseen() {
        val p = pose(ArtShape("M0 0h1", motion = ArtMotion.POP, layer = 2), 0f)
        assertEquals(0.4f, p.scale, 1e-4f)
        assertEquals(0f, p.alpha, 1e-4f)
    }

    @Test
    fun aPartArrivesFromItsOwnDepth() {
        val p = pose(ArtGroup(emptyList(), part = 2, layer = 3), 0f)
        assertEquals(-3 * calm.artDepth * 200f, p.dx, 1e-3f)
        assertEquals(3 * calm.artDepth * 0.7f * 100f, p.dy, 1e-3f)
        assertEquals(0f, p.alpha, 1e-4f)
    }

    @Test
    fun everyPartIsWholeOnceItLands() {
        val nodes = listOf(
            ArtGroup(emptyList(), part = 2, layer = 3),
            ArtShape("M0 0h1", motion = ArtMotion.POP, layer = 4),
            ArtShape("M0 0h1", motion = ArtMotion.TURN, layer = 1),
            ArtShape("M0 0h1", motion = ArtMotion.DRAW, layer = 2),
        )
        for (node in nodes) {
            val p = pose(node, dur * 5)
            assertEquals(ArtPose.Rest, p)
        }
    }

    @Test
    fun aBurstIsHiddenBeforeAndAfterItFlies() {
        val burst = ArtGroup(emptyList(), motion = ArtMotion.BURST)
        val start = dur * 0.6f
        assertEquals(0f, pose(burst, start - 1f).alpha, 1e-4f)
        assertTrue(pose(burst, start + dur * 0.2f).alpha > 0.9f)
        assertEquals(0f, pose(burst, start + dur + 1f).alpha, 1e-4f)
    }

    @Test
    fun aLineDrawsItself() {
        val line = ArtShape("M0 0h1", motion = ArtMotion.DRAW)
        val start = dur * 0.6f
        assertEquals(0f, pose(line, start).trim, 1e-4f)
        assertEquals(1f, pose(line, start + dur).trim, 1e-4f)
    }

    @Test
    fun anIdlingPartSwingsFurtherWhenDrawnSmall() {
        val idle = ArtShape("M0 0h1", motion = ArtMotion.POP or ArtMotion.IDLE)
        val from = dur * 1.6f
        assertEquals(8f * calm.artIdle, pose(idle, from + dur * 24 / 12).dx, 1e-2f)
        assertEquals(14f * calm.artIdle, pose(idle, from + dur * 13.5f / 12, small = true).dx, 1e-2f)
        assertEquals(-10f * calm.artIdle, pose(idle, from + dur * 24 / 6).dy, 1e-2f)
    }

    @Test
    fun anOrbitTurnsOnceARound() {
        val orbit = ArtShape("M0 0h1", motion = ArtMotion.ORBIT, layer = 2)
        val round = dur * 13.5f
        val from = dur * 1.6f + 2 * calm.artStep
        assertEquals(180f, pose(orbit, from + round / 6).rotate, 1f)
        assertEquals(0f, pose(orbit, from + round * 0.6f).rotate % 360f, 1e-3f)
        assertEquals(12f * calm.artIdle, pose(orbit, from).pivotDy, 1e-4f)
    }

    @Test
    fun aLandedPartRestsBetweenItsMovesAndStopsForGood() {
        val parts = listOf(
            ArtShape("M0 0h1", motion = ArtMotion.POP or ArtMotion.IDLE, layer = 3),
            ArtShape("M0 0h1", motion = ArtMotion.POP or ArtMotion.TWINKLE, layer = 7, beat = 3.1f),
            ArtShape("M0 0h1", motion = ArtMotion.ORBIT, layer = 6),
        )
        for (part in parts) {
            val still = pose(part, dur * 1000)
            var t = dur * 6
            var rested = 0f
            while (artRest(part, t, calm, false).isFinite()) {
                val rest = artRest(part, t, calm, false)
                if (rest > 0f) {
                    assertEquals(still, pose(part, t))
                    assertEquals(still, pose(part, t + rest * 0.99f))
                }
                rested += rest
                t += maxOf(rest, 16f)
            }
            assertEquals(still, pose(part, t))
            assertTrue("$rested of $t", rested > t * 0.6f)
        }
    }

    @Test
    fun aPartThatOnlyArrivesHasNothingToWaitFor() {
        assertEquals(Float.POSITIVE_INFINITY, artRest(ArtShape("M0 0h1", motion = ArtMotion.POP), dur, calm, false))
    }

    @Test
    fun aGlintSwellsOnItsBeat() {
        val glint = ArtShape("M0 0h1", motion = ArtMotion.POP or ArtMotion.TWINKLE, beat = 1.1f)
        val from = dur * 1.6f + dur * 1.1f
        assertEquals(1f + 0.6f * calm.artIdle, pose(glint, from + dur * 12 * 0.05f).scale, 1e-3f)
    }

    @Test
    fun motionOffShowsThePictureWhole() {
        val burst = ArtGroup(emptyList(), motion = ArtMotion.BURST)
        assertEquals(ArtPose.Hidden, pose(burst, 0f, GlimMotion.Off))
        val pop = ArtShape("M0 0h1", motion = ArtMotion.POP or ArtMotion.IDLE, part = 2, layer = 3)
        assertEquals(ArtPose.Rest, pose(pop, 0f, GlimMotion.Off))
        assertEquals(ArtScenePose.Rest, artScenePose(0f, GlimMotion.Off))
    }

    @Test
    fun aSceneTiltsBackFlat() {
        val start = artScenePose(0f, calm)
        assertEquals(calm.artTilt, start.rotateX, 1e-4f)
        assertEquals(-1.25f * calm.artTilt, start.rotateY, 1e-4f)
        assertEquals(ArtScenePose.Rest, artScenePose(dur * 2.4f, calm))
    }

    @Test
    fun aPicturesStoneStandsWellOffATileOnTheLightRamp() {
        val palette = ArtPalette(GlimColors.Light, GlimColors.Light.stoneText)
        val tile = lightness(GlimColors.Light.stoneSurface2)
        val stone = lightness(palette[ArtPaint.Stone])
        val deep = lightness(palette[ArtPaint.Deep])
        assertTrue("stone $stone against tile $tile", tile - stone >= 0.2)
        assertTrue("opening $deep against tile $tile", tile - deep >= 0.05)
        assertTrue("opening $deep against stone $stone", deep - stone >= 0.15)
    }

    @Test
    fun theDarkRampDrawsInItsOwnStone() {
        val palette = ArtPalette(GlimColors.Dark, GlimColors.Dark.stoneText)
        assertEquals(GlimColors.Dark.stoneSurface3, palette[ArtPaint.Stone])
        assertEquals(GlimColors.Dark.stoneGround, palette[ArtPaint.Deep])
    }

    @Test
    fun aStatePictureDrawsInTheColourOfItsState() {
        val colors = GlimColors.Light
        val palette = ArtPalette(colors, colors.stoneText)
        val states = mapOf("status-ok" to colors.statusOkSolid, "status-warn" to colors.statusWarnSolid, "status-fail" to colors.statusFailSolid)
        for ((name, color) in states) {
            val shapes = GlimPictures.byName.getValue(name).nodes.filterIsInstance<ArtShape>()
            assertEquals(name, setOf(color), shapes.flatMap { listOfNotNull(it.fill, it.stroke) }.map { palette[it] }.toSet())
        }
    }

    private fun lightness(color: Color) = color.convert(ColorSpaces.Oklab).red.toDouble()

    @Test
    fun theHousePicturesAreAllThere() {
        assertEquals(32, GlimPictures.byName.size)
        assertTrue(GlimPictures.byName.keys.containsAll(listOf("choice-alone", "choice-server", "empty-backups", "status-ok")))
    }
}
