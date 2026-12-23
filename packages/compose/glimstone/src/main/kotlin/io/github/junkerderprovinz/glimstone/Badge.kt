package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * A badge's colour, as `BadgeTone` in the core. Active is running work, on the
 * accent wash rather than a fifth state hue, and Muted has no ground at all.
 */
enum class GlimBadgeTone { Neutral, Ok, Warn, Fail, Active, Muted }

/** A badge's size stage: each pins the height and the room at its ends together. The height is a floor, so a larger font size grows the badge. */
enum class GlimBadgeSize(internal val height: Dp, internal val ends: Dp) {
    Small(18.dp, 6.dp),
    Medium(20.dp, 8.dp),
    Large(24.dp, 10.dp),
}

internal fun GlimColors.badgePaint(tone: GlimBadgeTone): Pair<Color, Color> = when (tone) {
    GlimBadgeTone.Neutral -> stoneSurface2 to stoneTextSub
    GlimBadgeTone.Ok -> statusOkBg to statusOkText
    GlimBadgeTone.Warn -> statusWarnBgStrong to statusWarnText
    GlimBadgeTone.Fail -> statusFailBg to statusFailText
    GlimBadgeTone.Active -> accentSoft to accentInk
    GlimBadgeTone.Muted -> Color.Transparent to stoneTextMuted
}

/**
 * The status chip: something you only read, where a button is something you
 * press. Mapping a state of the app to a [tone] stays with the caller.
 */
@Composable
fun GlimBadge(
    text: String,
    modifier: Modifier = Modifier,
    tone: GlimBadgeTone = GlimBadgeTone.Neutral,
    size: GlimBadgeSize = GlimBadgeSize.Medium,
    glyph: GlimGlyphData? = null,
) {
    val colors = GlimTheme.colors
    val (ground, ink) = colors.badgePaint(tone)
    Row(
        modifier
            .heightIn(min = size.height)
            .glimSurface(ground, glimOutline(colors.shape.pill))
            .padding(horizontal = size.ends),
        horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space2),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (glyph != null) GlimGlyph(glyph, size = 12.dp, color = ink)
        Text(text, maxLines = 1, style = glimType(GlimMetrics.textMeta, GlimType.TRACKING_META, GlimType.medium, ink).copy(lineHeight = 12.sp))
    }
}

/**
 * The small light that says how something stands. It is silent for the screen
 * reader, so words beside it, such as "Failed", carry the state.
 */
@Composable
fun GlimStatusDot(tone: GlimRowTone, modifier: Modifier = Modifier) {
    Box(modifier.size(6.dp).glimSurface(GlimTheme.colors.statusDot(tone), CircleShape))
}

// Running is the accent rather than a fifth state hue, and resting stays quiet.
internal fun GlimColors.statusDot(tone: GlimRowTone): Color = when (tone) {
    GlimRowTone.Ok -> statusOkSolid
    GlimRowTone.Warn -> statusWarnSolid
    GlimRowTone.Fail -> statusFailSolid
    GlimRowTone.Active -> accent
    GlimRowTone.Idle -> stoneTextMuted
}
