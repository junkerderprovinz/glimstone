package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.PlainTooltip
import androidx.compose.material3.Text
import androidx.compose.material3.TooltipAnchorPosition
import androidx.compose.material3.TooltipBox
import androidx.compose.material3.TooltipDefaults
import androidx.compose.material3.rememberTooltipState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.IntrinsicMeasurable
import androidx.compose.ui.layout.IntrinsicMeasureScope
import androidx.compose.ui.layout.LayoutModifier
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** The fills a button can take, as `ButtonTone` in the core. */
enum class GlimTone { Accent, Neutral, Subtle, Ok, Danger, Warn }

/**
 * The two button heights, as `ButtonSize` in the core. Key is the one step up,
 * for the button a screen exists for: the control that creates what it lists,
 * or one whose press is hard to undo (rule 19).
 */
enum class GlimButtonSize { Normal, Key }

/**
 * How much of a control is shown, as `LabelMode` in the core. Reactive shows
 * the glyph at rest and the words under the pointer or the focus.
 */
enum class GlimLabelMode { Text, TextGlyph, Glyph, Reactive }

/**
 * The width a label needs, as `widthStage` in the core: a fullwidth character
 * counts twice, a glyph and its gap about five, and each stage is a floor so a
 * mode change never moves the row.
 */
fun glimStageWidth(label: String, glyph: Boolean = false): Dp {
    var units = if (glyph) 5 else 0
    var i = 0
    while (i < label.length) {
        val c = label.codePointAt(i)
        val fullwidth = c in 0x1100..0x115f || c in 0x2e80..0xa4cf || c in 0xac00..0xd7a3 ||
            c in 0xf900..0xfaff || c in 0xfe30..0xfe6f || c in 0xff00..0xff60 || c in 0xffe0..0xffe6
        units += if (fullwidth) 2 else 1
        i += Character.charCount(c)
    }
    return when {
        units <= 10 -> GlimMetrics.btnWXs
        units <= 16 -> GlimMetrics.btnWSm
        units <= 26 -> GlimMetrics.btnWMd
        else -> GlimMetrics.btnWLg
    }
}

// Set by a place that holds several buttons in little room, a window's foot or
// the end of a list row: they hug their words down to the smallest floor, and
// one that is still too long runs onto a second line.
internal val LocalSnugButtons = staticCompositionLocalOf { false }

// A width stage is a floor for the words, but a parent that asks for the least width learns what the words alone need.
private data class WidthStage(val floor: Dp) : LayoutModifier {
    override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
        val least = if (constraints.minWidth > 0) constraints.minWidth else floor.roundToPx().coerceAtMost(constraints.maxWidth)
        val placeable = measurable.measure(constraints.copy(minWidth = least))
        return layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }

    override fun IntrinsicMeasureScope.minIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = measurable.maxIntrinsicWidth(height)

    override fun IntrinsicMeasureScope.maxIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) =
        maxOf(floor.roundToPx(), measurable.maxIntrinsicWidth(height))
}

/**
 * The one clickable control. The label is always the accessible name, also
 * where the mode shows only the glyph; then it is the tooltip too. A button
 * without a glyph shows its words in every mode, since a row of blank squares
 * cannot be identified. A null [onClick] disables it, and [busy] shows a
 * spinner in place of the glyph while the width stays. [GlimTone.Subtle] is
 * the quiet button for the second choice. A least width from outside, such as
 * `widthIn`, takes the place of the button's own width stage.
 */
@Composable
fun GlimButton(
    label: String,
    onClick: (() -> Unit)?,
    modifier: Modifier = Modifier,
    glyph: GlimGlyphData? = null,
    tone: GlimTone = GlimTone.Neutral,
    mode: GlimLabelMode = GlimLabelMode.TextGlyph,
    busy: Boolean = false,
    busyLabel: String = "Busy",
    size: GlimButtonSize = GlimButtonSize.Normal,
) = GlimButtonBody(label, onClick, modifier, glyph, tone, mode, busy, busyLabel, size = size)

/**
 * [GlimButton] with the parts a button built on it changes: a [paint] of
 * ground and ink in place of the tone's, a [stage] floor in place of its own
 * words', a [state] the screen reader hears as it changes, words that stay
 * out in every mode with [keepLabel], and a [cover] drawn over the ground.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
internal fun GlimButtonBody(
    label: String,
    onClick: (() -> Unit)?,
    modifier: Modifier = Modifier,
    glyph: GlimGlyphData? = null,
    tone: GlimTone = GlimTone.Neutral,
    mode: GlimLabelMode = GlimLabelMode.TextGlyph,
    busy: Boolean = false,
    busyLabel: String = "Busy",
    paint: Pair<Color, Color>? = null,
    stage: Dp? = null,
    state: String? = null,
    keepLabel: Boolean = false,
    cover: Modifier = Modifier,
    size: GlimButtonSize = GlimButtonSize.Normal,
) {
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()
    val focused by interaction.collectIsFocusedAsState()
    val snug = LocalSnugButtons.current
    val enabled = onClick != null
    val hasGlyph = glyph != null || busy
    val hides = !keepLabel && (mode == GlimLabelMode.Glyph || (mode == GlimLabelMode.Reactive && !hovered && !focused))
    val showText = !hasGlyph || !hides
    val showGlyph = hasGlyph && mode != GlimLabelMode.Text
    val surface = tone == GlimTone.Neutral || tone == GlimTone.Subtle
    // The fills and the washes deepen under the pointer only; the surface
    // tones take rule 40's tint under the keys as well, a little of the accent
    // in the ground and all of it in the glyph.
    val lit = hovered || (focused && surface)
    val tinted = (hovered || focused) && surface
    val key = size == GlimButtonSize.Key
    // The mark grows with the box, or a text-sized glyph in a taller frame reads as a small symbol.
    val mark = when {
        !key -> 14.dp
        hides -> 20.dp
        else -> 16.dp
    }
    val (rest, ink) = paint ?: fill(colors, tone, lit)
    val ground by animateColorAsState(rest, tween(motion.controlDur, easing = motion.ease), label = "ground")

    // On the outside, so a tooltip round the button cannot take its role away.
    val named = modifier.clearAndSetSemantics {
        role = Role.Button
        contentDescription = label
        if (busy) stateDescription = busyLabel
        else if (state != null) {
            stateDescription = state
            liveRegion = LiveRegionMode.Polite
        }
        if (!enabled) disabled()
        onClick { onClick?.invoke(); enabled }
    }
    val button = @Composable { outer: Modifier ->
        Row(
            outer
                .alpha(if (enabled) 1f else 0.5f)
                .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
                .glimSurface(
                    color = ground,
                    shape = glimOutline(colors.shape.pill),
                    shadows = when (tone) {
                        GlimTone.Accent -> lighting.accent
                        GlimTone.Neutral -> lighting.control
                        else -> emptyList()
                    },
                    brush = if (tone == GlimTone.Accent && paint == null) lighting.sheen else null,
                )
                .then(cover)
                .clickable(interaction, indication = null, enabled = enabled, onClick = { onClick?.invoke() })
                .heightIn(min = if (key) GlimMetrics.btnHKey else GlimMetrics.btnH)
                // The words take a width stage as a floor; the modes that hide them hug the glyph, a key button as a square.
                .then(
                    when {
                        hides && hasGlyph && key -> Modifier.defaultMinSize(minWidth = GlimMetrics.btnHKey)
                        hides && hasGlyph -> Modifier
                        else -> WidthStage(stage ?: if (snug) GlimMetrics.btnWXs else glimStageWidth(label, hasGlyph))
                    },
                )
                .padding(
                    horizontal = if (hides && hasGlyph && key) 0.dp else GlimMetrics.btnPadX,
                    vertical = if (snug && showText) GlimMetrics.space3 else 0.dp,
                ),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            if (showGlyph) {
                if (busy) CircularProgressIndicator(Modifier.size(mark), color = ink, strokeWidth = 2.dp)
                else GlimGlyph(glyph!!, size = mark, color = if (tinted) colors.accentGlyphLit else ink)
            }
            if (showGlyph && showText) Spacer(Modifier.width(GlimMetrics.btnGap))
            if (showText) {
                Text(
                    label,
                    textAlign = TextAlign.Center,
                    maxLines = if (snug) Int.MAX_VALUE else 1,
                    overflow = TextOverflow.Ellipsis,
                    style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, GlimType.medium, ink).copy(lineHeight = GlimMetrics.textBody * 1.4f),
                )
            }
        }
    }
    if (hides && hasGlyph) {
        TooltipBox(TooltipDefaults.rememberTooltipPositionProvider(TooltipAnchorPosition.Above), { PlainTooltip { Text(label) } }, rememberTooltipState(), named) { button(Modifier) }
    } else {
        button(named)
    }
}

private fun fill(c: GlimColors, tone: GlimTone, lit: Boolean): Pair<Color, Color> = when (tone) {
    GlimTone.Accent -> (if (lit) c.accentHover else c.accent) to c.accentContrast
    GlimTone.Neutral -> (if (lit) c.hover else c.stoneSurface3) to c.stoneText
    GlimTone.Subtle -> (if (lit) c.hover else c.stoneSurface2) to c.stoneText
    GlimTone.Ok -> (if (lit) c.statusOkWashHover else c.statusOkWash) to c.statusOkText
    GlimTone.Danger -> (if (lit) c.statusFailWashHover else c.statusFailWash) to c.statusFailText
    GlimTone.Warn -> (if (lit) c.statusWarnWashHover else c.statusWarnWash) to c.statusWarnText
}
