package io.github.junkerderprovinz.glimstone

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import kotlin.math.cbrt
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sqrt

/** The ratio body text needs, and the floor of every ink worked out here. */
const val GLIM_MIN_TEXT_CONTRAST = 4.5

/**
 * A filled control hovers toward the text colour (rule 21). Where that step
 * would take the fill's ink under 4.5:1, as on a mid-grey picked accent, the
 * hover takes the same step away from the ink, as applyAccent does on the web.
 */
val GlimColors.accentHover: Color
    get() {
        // A straight blend of the sRGB channels, as color-mix(in srgb) draws it.
        val toward = color(mix(rgb(accent), rgb(stoneText), HOVER_STEP.toDouble()))
        val ink = glimContrastOn(accent)
        if (ratio(rgb(ink), rgb(toward)) >= GLIM_MIN_TEXT_CONTRAST) return toward
        val away = if (luminance(rgb(ink)) > luminance(rgb(accent))) BLACK else WHITE
        return color(mix(rgb(accent), away, HOVER_STEP.toDouble()))
    }

/**
 * The accent as text on the page's ground: moved in OKLab onto the ramp's
 * lightness step, darker on a light ramp and lighter on a dark one, as
 * tokens.css does. Where that still misses 4.5:1 on the card or on the
 * accent's own wash there, it goes on toward black or white until it reads,
 * as applyAccent does on the web.
 */
val GlimColors.accentInk: Color
    get() {
        val onLight = ramp == GlimRamp.Light
        val lab = oklab(accent)
        val l = lab[0]
        val step = inkLightness.toDouble()
        var ink = accent
        if (if (onLight) l > step else l < step) {
            val k = if (onLight) step / l else (1 - step) / (1 - l)
            ink = srgb(step, lab[1] * k, lab[2] * k)
        }
        val card = if (onLight) WHITE else DARK_CARD
        val wash = rounded(mix(card, rgb(accent), SOFT_SHARE))
        val from = rgb(ink)
        if (min(ratio(from, card), ratio(from, wash)) >= GLIM_MIN_TEXT_CONTRAST) return ink
        return color(pushed(from, if (onLight) BLACK else WHITE, wash))
    }

/**
 * The accent as a glyph on the page's ground. A glyph is a shape, so on a light
 * ramp it keeps the accent clean where text has to darken, and only an accent
 * paler than the step comes down to it.
 */
val GlimColors.accentGlyph: Color
    get() {
        if (ramp != GlimRamp.Light) return accentInk
        val lab = oklab(accent)
        if (lab[0] <= GLYPH_STEP) return accent
        val k = GLYPH_STEP / lab[0]
        return srgb(GLYPH_STEP, lab[1] * k, lab[2] * k)
    }

private const val GLYPH_STEP = 0.86

/**
 * The accent as a glyph that lights up, on the hover or on the accent's wash,
 * as `--accent-glyph-lit`. Those grounds stand as light as the clean accent on
 * a light ramp, so there it comes down to the ink's step.
 */
val GlimColors.accentGlyphLit: Color
    get() {
        if (ramp != GlimRamp.Light) return accentGlyph
        val lab = oklab(accent)
        val step = inkLightness.toDouble()
        if (lab[0] <= step) return accent
        val k = step / lab[0]
        return srgb(step, lab[1] * k, lab[2] * k)
    }

/** The focus ring, the accent ink at full strength. */
val GlimColors.focusRing: Color get() = accentInk

/**
 * The ground of whatever the pointer is over, a button, a row, a menu entry
 * or a tile: a small step darker than stoneSurface3, in the accent's hue, as
 * `--hover`.
 */
val GlimColors.hover: Color
    get() {
        val lab = oklab(accent)
        return srgb(ramp.hover.toDouble(), lab[1] * HOVER_CHROMA, lab[2] * HOVER_CHROMA)
    }

/** The ramp this theme stands on, told apart by its ground. */
val GlimColors.ramp: GlimRamp
    get() = when {
        stoneGround == Color.Black -> GlimRamp.Oled
        stoneGround.luminance() > 0.5f -> GlimRamp.Light
        else -> GlimRamp.Dark
    }

/**
 * This theme with a picked accent: the stone tinted by it, and its fill ink
 * and its wash worked out the way applyAccent does on the web. On light a
 * focused field takes the wash too.
 */
fun GlimColors.withAccent(picked: Color): GlimColors {
    val soft = picked.copy(alpha = SOFT_SHARE.toFloat())
    return stoneOn(picked).copy(
        accent = picked,
        accentContrast = glimContrastOn(picked),
        accentSoft = soft,
        fieldFocus = if (ramp == GlimRamp.Light) soft else fieldFocus,
    )
}

/**
 * This theme with the stone on a ground tone of its own, the way applyTone
 * and applyToneStrength set it on the web. The accent stays.
 */
fun GlimColors.withTone(tone: Color, strength: GlimToneStrength = GlimToneStrength.Default): GlimColors =
    stoneOn(tone, strength.factor)

/**
 * The ink for text or a glyph on a fill: white or Carbon's near-black,
 * whichever reads better, and on the mid-tones where neither reaches 4.5:1,
 * the near-black pushed toward black until it does. The same as contrastOn
 * in the core.
 */
fun glimContrastOn(fill: Color): Color {
    val f = rgb(fill)
    val onWhite = ratio(f, WHITE)
    val onDark = ratio(f, DARK_INK)
    if (onWhite > onDark && onWhite >= GLIM_MIN_TEXT_CONTRAST) return Color.White
    if (onDark >= GLIM_MIN_TEXT_CONTRAST) return Color(0xFF161616)
    return color(pushed(DARK_INK, BLACK, f))
}

/**
 * A stone step on [tone]'s hue: OKLCH [lightness] with [share] of the tone's
 * chroma, at most [cap], both times [strength], as
 * `oklch(from var(--tone) ...)` in tokens.css.
 */
fun glimStone(tone: Color, lightness: Float, share: Float, cap: Float, strength: Float = 1f): Color {
    val lab = oklab(tone)
    val chroma = sqrt(lab[1] * lab[1] + lab[2] * lab[2])
    if (chroma == 0.0) return srgb(lightness.toDouble(), 0.0, 0.0)
    val k = min(chroma * share, cap.toDouble()) * strength / chroma
    return srgb(lightness.toDouble(), lab[1] * k, lab[2] * k)
}

// The hover's step, color-mix(accent 85%, text) in tokens.css, and the share
// of the accent in --accent-soft.
private const val HOVER_STEP = 0.15f
private const val SOFT_SHARE = 0.14

// Channels from 0 to 255, as the core's contrast.ts counts them.
private val WHITE = doubleArrayOf(255.0, 255.0, 255.0)
private val BLACK = doubleArrayOf(0.0, 0.0, 0.0)
private val DARK_INK = doubleArrayOf(22.0, 22.0, 22.0)
private val DARK_CARD = doubleArrayOf(38.0, 38.0, 38.0)

private fun rgb(c: Color) = doubleArrayOf((c.red * 255.0).roundToInt().toDouble(), (c.green * 255.0).roundToInt().toDouble(), (c.blue * 255.0).roundToInt().toDouble())

private fun rounded(c: DoubleArray) = DoubleArray(3) { Math.round(c[it]).toDouble() }

private fun color(c: DoubleArray) = Color(Math.round(c[0]).toInt(), Math.round(c[1]).toInt(), Math.round(c[2]).toInt())

private fun mix(from: DoubleArray, to: DoubleArray, t: Double) = DoubleArray(3) { from[it] + (to[it] - from[it]) * t }

private fun luminance(c: DoubleArray): Double {
    fun lin(v: Double) = linear(v / 255)
    return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
}

private fun ratio(a: DoubleArray, b: DoubleArray): Double {
    val x = luminance(a)
    val y = luminance(b)
    return (max(x, y) + 0.05) / (min(x, y) + 0.05)
}

// `from` moved toward `to` just far enough to reach 4.5:1 on `ground`, found
// by halving as contrast.ts does, so both sides land on the same colour.
private fun pushed(from: DoubleArray, to: DoubleArray, ground: DoubleArray): DoubleArray {
    var lo = 0.0
    var hi = 1.0
    repeat(16) {
        val mid = (lo + hi) / 2
        if (ratio(rounded(mix(from, to, mid)), ground) >= GLIM_MIN_TEXT_CONTRAST) hi = mid else lo = mid
    }
    return mix(from, to, hi)
}

private fun linear(v: Double) = if (v <= 0.04045) v / 12.92 else ((v + 0.055) / 1.055).pow(2.4)

private fun gamma(v: Double): Double {
    val g = if (v <= 0.0031308) 12.92 * v else 1.055 * v.pow(1 / 2.4) - 0.055
    return g.coerceIn(0.0, 1.0)
}

private fun oklab(c: Color): DoubleArray {
    val r = linear(c.red.toDouble())
    val g = linear(c.green.toDouble())
    val b = linear(c.blue.toDouble())
    val l = cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    val m = cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    val s = cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return doubleArrayOf(
        0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
        1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
        0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    )
}

private fun srgb(lightness: Double, a: Double, b: Double): Color {
    val l = (lightness + 0.3963377774 * a + 0.2158037573 * b).pow(3)
    val m = (lightness - 0.1055613458 * a - 0.0638541728 * b).pow(3)
    val s = (lightness - 0.0894841775 * a - 1.291485548 * b).pow(3)
    // Rounded to whole channels, as the web paints them.
    fun channel(v: Double) = (gamma(v) * 255).roundToInt()
    return Color(
        channel(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
        channel(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
        channel(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    )
}

/** [a] and [b] mixed in Oklab, [share] of it [a], as color-mix(in oklab) does; [bLightness] scales the lightness of [b] first. */
internal fun oklabMix(a: Color, b: Color, share: Float = 0.5f, bLightness: Float = 1f): Color {
    val x = oklab(a)
    val y = oklab(b)
    y[0] *= bLightness
    val s = share.toDouble()
    return srgb(x[0] * s + y[0] * (1 - s), x[1] * s + y[1] * (1 - s), x[2] * s + y[2] * (1 - s))
}
