package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.Hyphens
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp

// --row-h and --row-pad at the normal density.
private val FOLD_ROW_H = 41.6.dp
private val FOLD_ROW_PAD = GlimMetrics.space4

private val EaseOut = CubicBezierEasing(0f, 0f, 0.58f, 1f)
private val EaseIn = CubicBezierEasing(0.42f, 0f, 1f, 1f)

/**
 * A row that opens the text under it, for reading matter such as the answer
 * under a question on a help page. Pass [open] to hold the state yourself, and
 * [onOpenChange] hears every press; left out, it keeps its own state from
 * [defaultOpen]. A settings page puts what would hide in here on a page of its
 * own instead.
 */
@Composable
fun GlimFold(
    label: String,
    modifier: Modifier = Modifier,
    open: Boolean? = null,
    onOpenChange: ((Boolean) -> Unit)? = null,
    defaultOpen: Boolean = false,
    enabled: Boolean = true,
    content: @Composable () -> Unit,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    var own by remember { mutableStateOf(defaultOpen) }
    val shown = open ?: own
    val toggle: () -> Unit = {
        if (open == null) own = !shown
        onOpenChange?.invoke(!shown)
    }
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val ground by animateColorAsState(
        if (hovered && enabled) colors.hover else Color.Transparent,
        tween(motion.controlDur, easing = motion.ease),
        label = "ground",
    )
    val turn by animateFloatAsState(if (shown) 180f else 0f, tween(motion.controlDur, easing = motion.ease), label = "turn")

    Column(modifier.fillMaxWidth()) {
        Row(
            Modifier
                .reachOut(FOLD_ROW_PAD)
                .heightIn(min = FOLD_ROW_H)
                .glimFocusRing(focused, colors.shape.control, colors.focusRing)
                .glimSurface(ground, glimOutline(colors.shape.control))
                .semantics {
                    if (shown) collapse { toggle(); true } else expand { toggle(); true }
                }
                .clickable(source, indication = null, enabled = enabled, role = Role.Button, onClick = toggle)
                .padding(horizontal = FOLD_ROW_PAD, vertical = GlimMetrics.space2),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space6),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                label,
                Modifier.weight(1f),
                style = GlimTextStep.Body.style(GlimType.medium, if (enabled) colors.stoneText else colors.stoneTextMuted).copy(lineHeight = 20.sp, hyphens = Hyphens.Auto),
            )
            GlimGlyph(GlimGlyphs.expand, Modifier.rotate(turn), color = colors.stoneTextSub)
        }
        AnimatedVisibility(
            visible = shown,
            enter = expandVertically(tween(motion.controlDur, easing = EaseOut)) + fadeIn(tween(motion.controlDur, easing = EaseOut)),
            exit = shrinkVertically(tween(motion.controlDur, easing = EaseIn)) + fadeOut(tween(motion.controlDur, easing = EaseIn)),
        ) {
            Box(Modifier.padding(top = GlimMetrics.space2, bottom = GlimMetrics.space6)) {
                CompositionLocalProvider(
                    LocalContentColor provides colors.stoneTextSub,
                    LocalTextStyle provides GlimTextStep.Body.style(color = colors.stoneTextSub).copy(lineHeight = 1.5.em),
                    content = content,
                )
            }
        }
    }
}

// The lit row reaches past the label by its padding on both sides, so the label lines up with the field names around it.
private fun Modifier.reachOut(by: Dp): Modifier = layout { measurable, constraints ->
    val extra = (by * 2).roundToPx()
    val wide = if (constraints.hasBoundedWidth) constraints.maxWidth + extra else constraints.maxWidth
    val placeable = measurable.measure(constraints.copy(minWidth = wide, maxWidth = wide))
    layout(constraints.maxWidth, placeable.height) { placeable.place(-by.roundToPx(), 0) }
}

/**
 * What a list, table or panel shows while it holds nothing: one of the house
 * pictures such as [GlimPictures.emptyBackups], or else the page's own
 * [glyph], over a [title] that says what is missing, a one-line [hint] on how
 * to get there and an [action] that leads out. On its own it stands on a card;
 * [nested] inside one it keeps the height of a glyph and a line, so every
 * empty card on a page is as tall as the next.
 */
@Composable
fun GlimEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    art: GlimArtData? = null,
    glyph: GlimGlyphData? = null,
    hint: String? = null,
    nested: Boolean = false,
    action: (@Composable () -> Unit)? = null,
) {
    val colors = GlimTheme.colors
    val body = @Composable {
        Column(
            Modifier
                .fillMaxWidth()
                .then(if (nested) Modifier.heightIn(min = 58.dp).padding(vertical = GlimMetrics.space3) else Modifier),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(if (nested) GlimMetrics.space3 else GlimMetrics.space6, Alignment.CenterVertically),
        ) {
            when {
                art != null -> GlimArt(art, Modifier.width(96.dp))
                glyph != null -> GlimGlyph(glyph, size = 20.dp, color = colors.stoneTextMuted)
            }
            Text(title, textAlign = TextAlign.Center, style = GlimTextStep.Body.style(color = colors.stoneTextMuted).copy(lineHeight = 20.sp))
            if (hint != null) {
                Text(
                    hint,
                    // About the 65 characters the web holds a hint to.
                    Modifier.widthIn(max = 448.dp),
                    textAlign = TextAlign.Center,
                    style = GlimTextStep.Subline.style(color = colors.stoneTextMuted).copy(lineHeight = 20.sp),
                )
            }
            if (action != null) {
                if (onPhone()) GlimButtonRow(Modifier.padding(top = GlimMetrics.space8 - if (nested) GlimMetrics.space3 else GlimMetrics.space6)) { action() }
                else action()
            }
        }
    }
    if (nested) Box(modifier) { body() } else GlimCard(modifier, PaddingValues(GlimMetrics.space10)) { body() }
}

/** The six sizes of the type scale, one per role, each with its tracking. */
enum class GlimTextStep(val size: TextUnit, val tracking: Float) {
    /** The status head and a tile's one figure. */
    Status(GlimMetrics.textStatus, GlimType.TRACKING_STATUS),

    /** An emphasised row title, a window's title. */
    Title(GlimMetrics.textTitle, GlimType.TRACKING_TITLE),

    /** The title of a group inside a card. */
    Section(GlimMetrics.textSection, GlimType.TRACKING_SECTION),
    Body(GlimMetrics.textBody, GlimType.TRACKING_BODY),

    /** The text beside or under a name, a hint, a time. */
    Subline(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE),

    /** A notch badge, a count, a muted meta line. */
    Meta(GlimMetrics.textMeta, GlimType.TRACKING_META),
}

/** The house type at this step, in [weight] and [color]. */
fun GlimTextStep.style(weight: FontWeight = GlimType.regular, color: Color = Color.Unspecified): TextStyle =
    glimType(size, tracking, weight, color)

/** Text in the house type at one [step] of the scale, in the text colour unless given another. A word too long for its line is hyphenated. */
@Composable
fun GlimText(
    text: String,
    modifier: Modifier = Modifier,
    step: GlimTextStep = GlimTextStep.Body,
    weight: FontWeight = GlimType.regular,
    color: Color = GlimTheme.colors.stoneText,
    textAlign: TextAlign? = null,
    maxLines: Int = Int.MAX_VALUE,
    overflow: TextOverflow = TextOverflow.Clip,
) {
    Text(text, modifier, textAlign = textAlign, maxLines = maxLines, overflow = overflow, style = step.style(weight, color).copy(hyphens = Hyphens.Auto))
}
