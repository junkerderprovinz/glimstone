package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

fun hex(c: Color) = "#%02X%02X%02X".format((c.red * 255).roundToInt(), (c.green * 255).roundToInt(), (c.blue * 255).roundToInt())

private val BLUE = Color(0xFF1D99F3)

private fun steps(g: GlimColors) = listOf(
    g.stoneGround, g.stoneSidebar, g.stoneSurface, g.stoneSurface2, g.stoneSurface3, g.stoneHoverRaised, g.surfaceOverlay,
    g.toggleOff, g.toggleKnob, g.stoneBorder, g.stoneText, g.stoneTextSub, g.stoneTextMuted, g.sidebarText, g.fieldPlaceholder,
).map(::hex)

private val PRESETS = listOf("light" to GlimColors.Light, "dark" to GlimColors.Dark, "OLED" to GlimColors.Oled)

private fun opaque(c: Color) = Color((c.red * 255).roundToInt(), (c.green * 255).roundToInt(), (c.blue * 255).roundToInt())

private fun ratio(a: Color, b: Color): Double {
    val x = opaque(a).luminance().toDouble()
    val y = opaque(b).luminance().toDouble()
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)
}

private fun over(c: Color, ground: Color) = Color(
    ground.red + (c.red - ground.red) * c.alpha,
    ground.green + (c.green - ground.green) * c.alpha,
    ground.blue + (c.blue - ground.blue) * c.alpha,
)

private fun fromOklab(lightness: Double, a: Double, b: Double): Color {
    fun cube(v: Double) = v * v * v
    val l = cube(lightness + 0.3963377774 * a + 0.2158037573 * b)
    val m = cube(lightness - 0.1055613458 * a - 0.0638541728 * b)
    val s = cube(lightness - 0.0894841775 * a - 1.291485548 * b)
    fun channel(v: Double): Int {
        val g = if (v <= 0.0031308) 12.92 * v else 1.055 * v.pow(1 / 2.4) - 0.055
        return (g.coerceIn(0.0, 1.0) * 255).roundToInt()
    }
    return Color(
        channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    )
}

// What the colour picker can hand in, the same sweep as the core's
// tokenContrast test: twelve hues at low, mid and high chroma on four
// lightness steps, and a run of greys.
private val SWEEP = listOf(0.45, 0.6, 0.75, 0.9).flatMap { l ->
    listOf(0.02, 0.08, 0.2).flatMap { c -> (0 until 12).map { i -> fromOklab(l, c * cos(i * Math.PI / 6), c * sin(i * Math.PI / 6)) } }
} + listOf(0x22, 0x55, 0x6B, 0x77, 0x7B, 0x88, 0x99, 0xBB, 0xDD).map { Color(it, it, it) }

class ColorsTest {
    @Test
    fun theDefaultAccentGivesBackTheStoneTheTokensWereBuiltOn() {
        for ((name, base) in PRESETS) assertEquals(name, steps(base), steps(base.withAccent(base.accent)))
    }

    @Test
    fun theFocusedFieldFollowsThePickedAccentOnLightAlone() {
        assertEquals(GlimColors.Light.accentSoft, GlimColors.Light.fieldFocus)
        assertEquals(BLUE.copy(alpha = 0.14f), GlimColors.Light.withAccent(BLUE).fieldFocus)
        assertEquals(GlimColors.Dark.fieldFocus, GlimColors.Dark.withAccent(BLUE).fieldFocus)
    }

    // What the browser paints for the relative oklch() of each step on #1D99F3.
    @Test
    fun aPickedAccentTintsTheStoneAsTheWebDoes() {
        val light = GlimColors.Light.withAccent(BLUE)
        val dark = GlimColors.Dark.withAccent(BLUE)
        val oled = GlimColors.Oled.withAccent(BLUE)
        assertEquals("#F4F7FA", hex(light.stoneGround))
        assertEquals("#DDE0E3", hex(light.stoneSurface3))
        assertEquals("#13161A", hex(light.stoneText))
        assertEquals("#0D1115", hex(dark.stoneGround))
        assertEquals("#12171B", hex(dark.toggleKnob))
        assertEquals("#23282D", hex(dark.surfaceOverlay))
        assertEquals("#171B20", hex(oled.stoneSurface))
        assertEquals("#32373C", hex(oled.stoneSurface3))
    }

    @Test
    fun aGreyAccentLeavesTheStoneGrey() {
        val dark = GlimColors.Dark.withAccent(Color(0xFF777777))
        assertEquals("#101010", hex(dark.stoneGround))
        assertEquals("#282828", hex(dark.surfaceOverlay))
        assertEquals("#161616", hex(GlimColors.Light.withAccent(Color(0xFF777777)).stoneText))
    }

    @Test
    fun theOledGroundStaysBlackAndTheLightFloatingSurfaceWhite() {
        assertEquals(Color.Black, GlimColors.Oled.withAccent(BLUE).stoneGround)
        assertEquals(Color.White, GlimColors.Light.withAccent(BLUE).surfaceOverlay)
    }

    @Test
    fun theStrengthsAreNeutralSoftAndStrongAtTheFactorsOfTokensCss() {
        assertEquals(listOf(0f, 1f, 3f), GlimToneStrength.entries.map { it.factor })
        assertEquals(GlimToneStrength.Soft, GlimToneStrength.Default)
    }

    @Test
    fun aGroundToneOfItsOwnTintsTheStoneApartFromTheAccent() {
        val sunflower = Color(0xFFFCC419)
        val toned = GlimColors.Dark.withAccent(sunflower).withTone(BLUE)
        assertEquals(sunflower, toned.accent)
        assertEquals(steps(GlimColors.Dark.withAccent(BLUE)), steps(toned))
        assertEquals(steps(GlimColors.Light.withAccent(BLUE)), steps(GlimColors.Light.withTone(BLUE, GlimToneStrength.Soft)))
    }

    @Test
    fun aNeutralToneLeavesTheStoneGreyAndAStrongOneMovesItFurther() {
        val grey = GlimColors.Dark.withTone(BLUE, GlimToneStrength.Neutral).stoneSurface
        assertEquals(grey.blue, grey.red, 1 / 510f)
        assertEquals(grey.blue, grey.green, 1 / 510f)
        fun spread(c: Color) = abs(((c.blue - c.red) * 255).roundToInt())
        assertTrue(spread(GlimColors.Dark.withTone(BLUE, GlimToneStrength.Strong).stoneSurface) > spread(GlimColors.Dark.withTone(BLUE).stoneSurface) * 2)
    }

    @Test
    fun glimColorsTakesTheAccentAToneAndItsStrength() {
        val picked = glimColors(dark = true, accent = BLUE)
        assertEquals(BLUE, picked.accent)
        assertEquals("#0D1115", hex(picked.stoneGround))
        val toned = glimColors(dark = true, accent = Color(0xFFFCC419), tone = BLUE, toneStrength = GlimToneStrength.Strong)
        assertEquals(steps(GlimColors.Dark.withTone(BLUE, GlimToneStrength.Strong)), steps(toned))
    }

    @Test
    fun everyPickedAccentKeepsItsInksAt45To1() {
        assertEquals(153, SWEEP.size)
        val misses = mutableListOf<String>()
        for ((name, base) in PRESETS) {
            for (picked in SWEEP) {
                val g = base.withAccent(picked)
                fun check(what: String, ink: Color, ground: Color) {
                    val r = ratio(ink, ground)
                    if (r < GLIM_MIN_TEXT_CONTRAST) misses += "$name ${hex(picked)} $what ${"%.2f".format(r)}"
                }
                check("ink on the fill", g.accentContrast, g.accent)
                check("ink on the hover", g.accentContrast, g.accentHover)
                for (ground in listOf(g.stoneGround, g.stoneSidebar, g.stoneSurface, g.stoneSurface2)) check("text on the ground", g.accentInk, ground)
                check("text on the wash", g.accentInk, over(g.accentSoft, g.stoneSurface))
                check("text on the hover", g.stoneText, g.hover)
                check("secondary text on the hover", g.stoneTextSub, g.hover)
            }
        }
        assertEquals(emptyList<String>(), misses)
    }

    // The colours packages/core/src/contrast.ts hands out for the same accents.
    @Test
    fun aPickedAccentGetsTheSameColoursAsOnTheWeb() {
        data class Case(val accent: Long, val onFill: String, val inkLight: String, val inkDark: String, val hoverLight: String?, val hoverDark: String?)
        val cases = listOf(
            Case(0xFF777777, "#060606", "#636363", "#ABABAB", "#8B8B8B", null),
            Case(0xFF009E34, "#161616", "#007926", "#75C07C", "#26AD52", null),
            Case(0xFF00A385, "#161616", "#00755E", "#6CBDA6", "#26B197", null),
            Case(0xFF1D99F3, "#161616", "#1067A6", "#62B1F8", null, null),
            Case(0xFF6B6B6B, "#FFFFFF", "#636363", "#ABABAB", null, "#5B5B5B"),
        )
        for (case in cases) {
            val c = Color(case.accent)
            assertEquals(hex(c), case.onFill, hex(glimContrastOn(c)))
            assertEquals(hex(c), case.inkLight, hex(GlimColors.Light.withAccent(c).accentInk))
            assertEquals(hex(c), case.inkDark, hex(GlimColors.Dark.withAccent(c).accentInk))
            case.hoverLight?.let { assertEquals(hex(c), it, hex(GlimColors.Light.withAccent(c).accentHover)) }
            case.hoverDark?.let { assertEquals(hex(c), it, hex(GlimColors.Dark.withAccent(c).accentHover)) }
        }
    }

    // The web's inks for the same accents, from packages/core/src/oklab.ts.
    private fun assertNear(expected: Long, actual: Color) {
        val want = Color(expected)
        for ((a, b) in listOf(actual.red to want.red, actual.green to want.green, actual.blue to want.blue)) {
            assertTrue("${hex(actual)} is not ${hex(want)}", abs(a - b) <= 1.5f / 255)
        }
    }

    @Test
    fun theInkSitsOnTheRampsLightnessStep() {
        assertNear(0xFF7C5F07, GlimColors.Light.accentInk)
        assertEquals(GlimColors.Dark.accent, GlimColors.Dark.accentInk)
        assertNear(0xFF62B1F8, GlimColors.Dark.copy(accent = BLUE).accentInk)
        assertEquals(GlimColors.Light.accentInk, GlimColors.Light.focusRing)
    }

    @Test
    fun aGlyphKeepsTheAccentCleanOnLight() {
        assertEquals(GlimColors.Light.accent, GlimColors.Light.accentGlyph)
        assertEquals(BLUE, GlimColors.Light.withAccent(BLUE).accentGlyph)
        assertEquals(GlimColors.Dark.withAccent(BLUE).accentInk, GlimColors.Dark.withAccent(BLUE).accentGlyph)
        assertTrue(ratio(GlimColors.Light.withAccent(Color.White).accentGlyph, Color.White) > 1.4)
    }

    @Test
    fun aLitGlyphStandsOutOnTheHoverAndTheWashForEveryPresetAccent() {
        val presets = listOf(0xFFFCC419, 0xFF1D99F3, 0xFF6FDC8C, 0xFFFF8389, 0xFFBE95FF, 0xFFFF832B, 0xFF3DDBD9, 0xFFFF7EB6)
        for (preset in PRESETS.map { it.second }) {
            for (accent in presets) {
                val g = preset.withAccent(Color(accent))
                val wash = over(g.accentSoft, g.stoneSurface)
                assertTrue("${hex(g.accent)} on ${g.ramp}", ratio(g.accentGlyphLit, g.hover) >= 3.0 && ratio(g.accentGlyphLit, wash) >= 3.0)
            }
        }
        assertEquals(GlimColors.Light.accentInk, GlimColors.Light.accentGlyphLit)
        assertEquals(GlimColors.Dark.accentGlyph, GlimColors.Dark.accentGlyphLit)
    }

    @Test
    fun theHoverIsTheAccentASmallStepDarkerThanSurface3() {
        assertNear(0xFF423822, GlimColors.Dark.hover)
        assertNear(0xFF3A301B, GlimColors.Oled.hover)
        assertNear(0xFFE4D8BE, GlimColors.Light.hover)
        assertNear(0xFF2A3B4B, GlimColors.Dark.withAccent(BLUE).hover)
        assertNear(0xFFC7DCF1, GlimColors.Light.withAccent(BLUE).hover)
    }

    @Test
    fun aStateWashIsItsSolidAtAFixedShareDeeperUnderThePointer() {
        val g = GlimColors.Dark
        assertEquals(g.statusFailSolid.copy(alpha = 0.17f), g.statusFailWash)
        assertEquals(g.statusFailSolid.copy(alpha = 0.22f), g.statusFailWashHover)
        assertEquals(g.statusOkSolid.copy(alpha = 0.17f), g.statusOkWash)
    }

    @Test
    fun aFieldRestsOnATranslucentStepAndAScrimShowsWhatLiesUnder() {
        for ((_, g) in PRESETS) assertTrue(g.fieldRest.alpha < 0.2f)
        assertTrue(GlimColors.Dark.glimScrim.alpha < 0.6f)
    }
}
