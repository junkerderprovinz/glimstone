package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.absoluteOffset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.AbsoluteAlignment
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** One segment of [GlimSelector]. Its label is its accessible name. */
@Immutable
data class GlimSelectorItem(val id: String, val label: String, val glyph: GlimGlyphData? = null, val enabled: Boolean = true)

/**
 * The two scales of `Selector`. [Big] pins every segment to the widest label,
 * the page-level picker, and shares the box evenly when the strip spans one.
 * Where they do not fit that way, each takes its own width.
 * [Small] hugs each label, the compact strip at a settings row's end.
 */
enum class GlimSelectorScale { Big, Small }

/**
 * How the arrows choose. [Manual] moves the focus and chooses on Space, Enter
 * or a press, as a radio group, for a strip that saves a setting. [Auto]
 * chooses as the focus moves, as a tab strip, since tabs promise a panel that
 * changes.
 */
enum class GlimActivation { Auto, Manual }

/** The test tag of the accent thumb under the chosen segment. */
object GlimSelectorTags {
    const val THUMB = "glim-selector-thumb"
}

private data class Span(val x: Int, val width: Int)

/**
 * The one horizontal selector in its well: segments in a groove of
 * stone-surface3, and one accent thumb that glides from the old choice to the
 * new. Only the chosen segment is filled. The strip stays on one row: short of
 * room it drops its glyphs, if every segment has one, and then cuts its labels
 * short. [label] names the strip for a screen reader, and inside a
 * [GlimFieldRow] the row's name stands in for it.
 */
@Composable
fun GlimSelector(
    items: List<GlimSelectorItem>,
    selected: String?,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    scale: GlimSelectorScale = GlimSelectorScale.Big,
    activation: GlimActivation = GlimActivation.Manual,
) {
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val density = LocalDensity.current
    val name = label ?: LocalGlimFieldName.current
    val sources = remember(items.size) { List(items.size) { MutableInteractionSource() } }
    val focus = remember(items.size) { List(items.size) { FocusRequester() } }
    val hovered = sources.map { it.collectIsHoveredAsState().value }
    val spans = remember(items.size) { mutableStateMapOf<Int, Span>() }
    val index = items.indexOfFirst { it.id == selected }
    val x = remember { Animatable(0f) }
    val width = remember { Animatable(0f) }
    var placed by remember { mutableStateOf(false) }
    val big = scale == GlimSelectorScale.Big
    val glyphSize = if (big) 20.dp else 16.dp
    val glyphGap = if (big) GlimMetrics.space4 else GlimMetrics.space3
    val allGlyphs = items.all { it.glyph != null }
    var tight by remember { mutableStateOf(false) }
    val wordsOnly = tight && allGlyphs
    val target = spans[index]

    LaunchedEffect(target) {
        if (target == null) return@LaunchedEffect
        if (!placed) {
            x.snapTo(target.x.toFloat())
            width.snapTo(target.width.toFloat())
            placed = true
        } else {
            val glide = tween<Float>(motion.pageDur, easing = motion.spring)
            launch { x.animateTo(target.x.toFloat(), glide) }
            width.animateTo(target.width.toFloat(), glide)
        }
    }

    val pill = glimOutline(colors.shape.pill)
    Box(
        modifier
            .glimSurface(colors.stoneSurface3, pill)
            .padding(GlimMetrics.space2)
            .selectableGroup()
            .then(if (name != null) Modifier.semantics { contentDescription = name } else Modifier),
        propagateMinConstraints = true,
    ) {
        if (index >= 0 && placed) {
            Box(
                Modifier
                    .matchParentSize()
                    .wrapContentSize(AbsoluteAlignment.TopLeft)
                    .absoluteOffset { IntOffset(x.value.roundToInt(), 0) }
                    .testTag(GlimSelectorTags.THUMB)
                    .size(with(density) { width.value.toDp() }, GlimMetrics.btnHKey)
                    .glimSurface(
                        color = if (hovered[index] && items[index].enabled) colors.accentHover else colors.accent,
                        shape = pill,
                        shadows = lighting.accent,
                        brush = lighting.sheen,
                    ),
            )
        }
        Segments(scale, dropped = if (wordsOnly) listOf(glyphSize, glyphGap) else emptyList(), onRoom = { tight = !it }) {
            items.forEachIndexed { i, item ->
                val chosen = i == index
                val focused by sources[i].collectIsFocusedAsState()
                val lit = hovered[i] && !chosen && item.enabled
                val ink by animateColorAsState(segmentInk(colors, item.enabled, chosen, lit), tween(motion.controlDur, easing = motion.ease), label = "ink")
                val ground by animateColorAsState(if (lit) colors.hover else Color.Transparent, tween(motion.controlDur, easing = motion.ease), label = "ground")
                Row(
                    Modifier
                        .onPlaced { spans[i] = Span(it.positionInParent().x.roundToInt(), it.size.width) }
                        .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
                        .then(
                            // Until the thumb is placed the chosen segment keeps its own fill, so nothing flashes empty.
                            if (chosen && !placed) Modifier.glimSurface(colors.accent, pill, lighting.accent, lighting.sheen)
                            else Modifier.glimSurface(ground, pill),
                        )
                        .focusRequester(focus[i])
                        .selectorKeys(items, i, activation, focus, onSelect)
                        .selectable(chosen, sources[i], indication = null, enabled = item.enabled, role = if (activation == GlimActivation.Auto) Role.Tab else Role.RadioButton) { onSelect(item.id) }
                        .padding(horizontal = GlimMetrics.space6),
                    horizontalArrangement = Arrangement.spacedBy(glyphGap, Alignment.CenterHorizontally),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (item.glyph != null && !wordsOnly) GlimGlyph(item.glyph, size = glyphSize, color = ink)
                    Text(
                        item.label,
                        Modifier.weight(1f, fill = false),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = if (big) {
                            glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, if (chosen) GlimType.strong else GlimType.medium, ink).copy(lineHeight = 20.sp)
                        } else {
                            glimType(GlimMetrics.textMeta, GlimType.TRACKING_META, if (chosen) GlimType.strong else GlimType.medium, ink).copy(lineHeight = 16.sp)
                        },
                    )
                }
            }
        }
    }
}

// The segments share the track: pinned to the widest label while they fit that
// way or hugging their own, spread over the room a spanning strip gives, and
// shared evenly once they do not fit. Under a finger every segment takes the
// key height. [dropped] is what each segment has left out, and [onRoom] hears
// whether they would fit with it. It is told while placing, since a parent that
// asks for intrinsic sizes measures with room without end.
@Composable
private fun Segments(scale: GlimSelectorScale, dropped: List<Dp>, onRoom: (Boolean) -> Unit, content: @Composable () -> Unit) {
    Layout(content) { measurables, constraints ->
        val n = measurables.size
        val height = GlimMetrics.btnHKey.roundToPx()
        if (n == 0) return@Layout layout(constraints.minWidth, height) {}
        val gaps = GlimMetrics.space2.roundToPx() * (n - 1)
        val natural = measurables.map { it.maxIntrinsicWidth(height) }
        val room = if (constraints.hasBoundedWidth) constraints.maxWidth - gaps else Int.MAX_VALUE
        val floor = (constraints.minWidth - gaps).coerceAtLeast(0)
        val left = dropped.sumOf { it.roundToPx() }
        val fits = natural.sum() + left * n <= room
        val widths = when {
            scale == GlimSelectorScale.Big && (natural.max() + left) * n <= room -> even(maxOf(natural.max() * n, floor), n)
            natural.sum() <= room -> {
                val extra = even((floor - natural.sum()).coerceAtLeast(0), n)
                natural.mapIndexed { i, w -> w + extra[i] }
            }
            else -> even(room, n)
        }
        val placeables = measurables.mapIndexed { i, m -> m.measure(Constraints.fixed(widths[i], height)) }
        layout(widths.sum() + gaps, height) {
            onRoom(fits)
            var at = 0
            placeables.forEach {
                it.placeRelative(at, 0)
                at += it.width + GlimMetrics.space2.roundToPx()
            }
        }
    }
}

// Shares [total] pixels over [n] segments, the odd pixels to the first ones.
private fun even(total: Int, n: Int): List<Int> = List(n) { total / n + if (it < total % n) 1 else 0 }

// The disabled ink is the stylesheet's color-mix of the text at 38%.
private fun segmentInk(c: GlimColors, enabled: Boolean, chosen: Boolean, lit: Boolean): Color = when {
    !enabled -> c.stoneText.copy(alpha = 0.38f)
    chosen -> c.accentContrast
    lit -> c.stoneText
    else -> c.stoneTextSub
}

// The arrows step over a disabled segment, wrap at the ends and follow the
// reading direction. Space and Enter choose the focused segment.
@Composable
private fun Modifier.selectorKeys(
    items: List<GlimSelectorItem>,
    i: Int,
    activation: GlimActivation,
    focus: List<FocusRequester>,
    onSelect: (String) -> Unit,
): Modifier {
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    return onPreviewKeyEvent { e ->
        val open = items.indices.filter { items[it].enabled }
        if (e.type != KeyEventType.KeyDown || open.isEmpty()) return@onPreviewKeyEvent false
        if (e.key == Key.Spacebar || e.key == Key.Enter) {
            onSelect(items[i].id)
            return@onPreviewKeyEvent true
        }
        val here = open.indexOf(i)
        val step = when (e.key) {
            Key.DirectionRight -> if (rtl) here - 1 else here + 1
            Key.DirectionLeft -> if (rtl) here + 1 else here - 1
            Key.MoveHome -> 0
            Key.MoveEnd -> open.lastIndex
            else -> return@onPreviewKeyEvent false
        }
        val next = open[step.mod(open.size)]
        if (activation == GlimActivation.Auto) onSelect(items[next].id)
        focus[next].requestFocus()
        true
    }
}
