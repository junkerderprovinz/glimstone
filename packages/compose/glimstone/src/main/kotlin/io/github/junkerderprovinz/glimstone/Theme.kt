package io.github.junkerderprovinz.glimstone

import android.provider.Settings
import androidx.compose.animation.core.Easing
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.em

/**
 * The light, glyph, layout and motion engines the user picked. The web keeps
 * them on the root as `data-light`, `data-glyphs`, `data-layout` and
 * `data-motion`.
 */
@Immutable
data class GlimEngines(
    val light: GlimLight = GlimLight.Default,
    val glyphs: GlimGlyphStyle = GlimGlyphStyle.Default,
    val layout: GlimLayout = GlimLayout.Default,
    val motion: GlimMotion = GlimMotion.Default,
)

/**
 * A CSS `linear()` easing: straight runs between the given points, which is
 * how the stylesheet writes a spring so the browser and the phone play the
 * same curve. [points] holds each point's time and value in turn.
 */
class GlimLinearEasing(private vararg val points: Float) : Easing {
    override fun transform(fraction: Float): Float {
        for (i in 2 until points.size step 2) {
            val t0 = points[i - 2]
            val v0 = points[i - 1]
            val t1 = points[i]
            val v1 = points[i + 1]
            if (fraction <= t1) return if (t1 == t0) v1 else v0 + (v1 - v0) * (fraction - t0) / (t1 - t0)
        }
        return points.last()
    }
}

val LocalGlimColors = staticCompositionLocalOf { GlimColors.Dark }
val LocalGlimEngines = staticCompositionLocalOf { GlimEngines() }
val LocalGlimWords = staticCompositionLocalOf { GlimWords.of("en") }

/** What a composable inside [GlimStoneTheme] reads. */
object GlimTheme {
    val colors: GlimColors
        @Composable @ReadOnlyComposable get() = LocalGlimColors.current

    val engines: GlimEngines
        @Composable @ReadOnlyComposable get() = LocalGlimEngines.current

    val words: GlimWords
        @Composable @ReadOnlyComposable get() = LocalGlimWords.current

    /** What the light level draws on the theme's ramp. */
    val lighting: GlimLighting
        @Composable @ReadOnlyComposable get() = engines.light.on(dark = !colors.isLight)

    /**
     * The motion level to play. A system that turns animations off gets off,
     * except under storm, the one level that still animates there, as on the
     * web.
     */
    val motion: GlimMotion
        @Composable get() {
            val motion = engines.motion
            val scale = Settings.Global.getFloat(LocalContext.current.contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 1f)
            return if (scale == 0f && motion != GlimMotion.Storm) GlimMotion.Off else motion
        }
}

/** The house face, shipped with the package; each weight is a position on its axis. */
val GlimFontFamily = FontFamily(
    listOf(GlimType.regular, GlimType.medium, GlimType.strong).map {
        Font(R.font.ibm_plex_sans, it, variationSettings = FontVariation.Settings(FontVariation.weight(it.weight)))
    },
)

/** A size of the house type with its tracking, as tokens.css sets it. */
fun glimType(size: TextUnit, tracking: Float, weight: FontWeight = GlimType.regular, color: Color = Color.Unspecified) = TextStyle(
    fontFamily = GlimFontFamily,
    fontSize = size,
    letterSpacing = tracking.em,
    fontWeight = weight,
    color = color,
)

/**
 * GlimStone round [content]: the colours, the engines, and a MaterialTheme
 * that carries them for the Material parts an app still uses. [oled] puts the
 * dark theme on true black and leaves the light one as it is. [accent] tints
 * the stone and the fills as a picked colour does on the web, and [tone] gives
 * the stone a hue of its own at [toneStrength]. [words] are the ones the
 * components say themselves, by default in the system's language.
 */
@Composable
fun GlimStoneTheme(
    dark: Boolean = isSystemInDarkTheme(),
    shape: GlimShape = GlimShape.Soft,
    oled: Boolean = false,
    accent: Color? = null,
    tone: Color? = null,
    toneStrength: GlimToneStrength = GlimToneStrength.Default,
    light: GlimLight = GlimLight.Default,
    glyphs: GlimGlyphStyle = GlimGlyphStyle.Default,
    layout: GlimLayout = GlimLayout.Default,
    motion: GlimMotion = GlimMotion.Default,
    words: GlimWords? = null,
    content: @Composable () -> Unit,
) {
    val colors = glimColors(dark, shape, oled, accent, tone, toneStrength)
    val language = LocalConfiguration.current.locales[0].toLanguageTag()
    CompositionLocalProvider(
        LocalGlimColors provides colors,
        LocalGlimEngines provides GlimEngines(light, glyphs, layout, motion),
        LocalGlimWords provides (words ?: remember(language) { GlimWords.of(language) }),
    ) {
        MaterialTheme(colorScheme = colors.scheme(dark), typography = glimTypography(colors)) {
            // The ink a glyph or a status picture takes when nothing sets its own.
            CompositionLocalProvider(LocalContentColor provides colors.stoneText, content = content)
        }
    }
}

/** The colours [GlimStoneTheme] works out, for an app that sets its own locals. */
fun glimColors(
    dark: Boolean,
    shape: GlimShape = GlimShape.Soft,
    oled: Boolean = false,
    accent: Color? = null,
    tone: Color? = null,
    toneStrength: GlimToneStrength = GlimToneStrength.Default,
): GlimColors {
    var colors = (if (!dark) GlimColors.Light else if (oled) GlimColors.Oled else GlimColors.Dark).copy(shape = shape)
    if (accent != null) colors = colors.withAccent(accent)
    if (tone != null || toneStrength != GlimToneStrength.Default) colors = colors.withTone(tone ?: colors.accent, toneStrength)
    return colors
}

private fun GlimColors.scheme(dark: Boolean): ColorScheme {
    val base = if (dark) darkColorScheme() else lightColorScheme()
    return base.copy(
        primary = accent,
        onPrimary = accentContrast,
        background = stoneGround,
        onBackground = stoneText,
        surface = stoneSurface,
        onSurface = stoneText,
        onSurfaceVariant = stoneTextSub,
        surfaceContainer = surfaceOverlay,
        error = statusFailText,
        // Material tints raised surfaces with the primary; the stone carries no tint of its own.
        surfaceTint = Color.Transparent,
    )
}

private fun glimTypography(c: GlimColors): Typography {
    val body = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = c.stoneText)
    return Typography(
        headlineSmall = glimType(GlimMetrics.textStatus, GlimType.TRACKING_STATUS, GlimType.strong, c.stoneText),
        titleMedium = glimType(GlimMetrics.textTitle, GlimType.TRACKING_TITLE, GlimType.strong, c.stoneText),
        titleSmall = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, GlimType.medium, c.stoneText),
        bodyLarge = body,
        bodyMedium = body,
        bodySmall = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = c.stoneTextSub),
        labelLarge = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, GlimType.medium, c.stoneText),
        labelMedium = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, GlimType.medium, c.stoneText),
        labelSmall = glimType(GlimMetrics.textMeta, GlimType.TRACKING_META, GlimType.medium, c.stoneText),
    )
}
