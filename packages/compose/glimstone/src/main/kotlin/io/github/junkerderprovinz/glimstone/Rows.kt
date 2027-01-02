package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.IntrinsicMeasurable
import androidx.compose.ui.layout.IntrinsicMeasureScope
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.LayoutModifier
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.layout.Placeable
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.Hyphens
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// A control inside a row takes the row's name as its own, as useFieldName does on the web.
internal val LocalGlimFieldName = compositionLocalOf<String?> { null }

// The shared name column of a GlimFieldRowGroup: as wide as its longest name.
private class NameColumn {
    val widths = mutableStateMapOf<Any, Int>()
    val width: Int get() = widths.values.maxOrNull() ?: 0
}

private val LocalNameColumn = compositionLocalOf<NameColumn?> { null }

// Below this width a group's rows wrap on their own, as on a phone.
private val GROUP_NARROW = 416.dp

// --row-h at the normal density and --list-value-w in tokens.css.
private val ROW_H = 41.6.dp
private val LIST_VALUE = 72.sp

/**
 * One labelled row of a card (rule 35): [label] at the start and the
 * [control] at the end, which takes the row's name as its accessible name. A
 * control that leaves the name no room drops under it and keeps the row's
 * end.
 */
@Composable
fun GlimFieldRow(label: String, modifier: Modifier = Modifier, control: @Composable () -> Unit) {
    val colors = GlimTheme.colors
    CompositionLocalProvider(LocalGlimFieldName provides label) {
        FieldRowLayout(modifier, { Text(label, style = rowName(colors.stoneText).copy(hyphens = Hyphens.Auto)) }, control)
    }
}

/** A row with only a value to show, such as a size, in body ink at the row's end. */
@Composable
fun GlimFieldRow(label: String, value: String, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    GlimFieldRow(label, modifier) {
        Text(value, maxLines = 1, style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = colors.stoneText).copy(fontFeatureSettings = "tnum, lnum"))
    }
}

/**
 * A row with a switch, one target from end to end as a settings row on a
 * phone is: a press anywhere on it flips the switch, and a screen reader
 * hears one switch named [label]. A null [onChange] disables it.
 */
@Composable
fun GlimSwitchRow(label: String, value: Boolean, onChange: ((Boolean) -> Unit)?, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val ground by animateColorAsState(if (hovered && onChange != null) colors.hover else Color.Transparent, tween(motion.contentDur, easing = motion.ease), label = "ground")
    val radius = colors.shape.control
    FieldRowLayout(
        modifier
            .glimFocusRing(focused, radius, colors.focusRing)
            // The ground reaches past the row as a spread shadow does, so the row's edges stay in line with the rows around it.
            .drawBehind {
                val reach = GlimMetrics.space4.toPx()
                drawRoundRect(ground, Offset(-reach, -reach), Size(size.width + reach * 2, size.height + reach * 2), CornerRadius(radius.dp.toPx() + reach))
            }
            .toggleable(value, source, indication = null, enabled = onChange != null, role = Role.Switch) { onChange?.invoke(it) },
        { Text(label, style = rowName(colors.stoneText).copy(hyphens = Hyphens.Auto)) },
        { Box(Modifier.clearAndSetSemantics {}) { GlimSwitch(label, value, onChange, hideLabel = true) } },
    )
}

/**
 * Rows that share one column for their names, as wide as the longest, so
 * the controls start on one line. In a narrow group each row wraps on its own.
 */
@Composable
fun GlimFieldRowGroup(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val column = remember { NameColumn() }
    BoxWithConstraints(modifier) {
        CompositionLocalProvider(LocalNameColumn provides if (maxWidth < GROUP_NARROW) null else column) {
            Column(verticalArrangement = Arrangement.spacedBy(GlimMetrics.space4), content = content)
        }
    }
}

@Composable
private fun FieldRowLayout(modifier: Modifier, name: @Composable () -> Unit, control: @Composable () -> Unit) {
    val column = LocalNameColumn.current
    val key = remember { Any() }
    if (column != null) DisposableEffect(column) { onDispose { column.widths.remove(key) } }
    Layout({ Box { name() }; Box { control() } }, modifier) { (nameSlot, controlSlot), c ->
        val gap = (if (column != null) GlimMetrics.space6 else GlimMetrics.space8).roundToPx()
        val least = GlimMetrics.btnH.roundToPx()
        val natural = nameSlot.maxIntrinsicWidth(Constraints.Infinity)
        if (column != null && column.widths[key] != natural) column.widths[key] = natural
        if (!c.hasBoundedWidth) {
            val n = nameSlot.measure(Constraints())
            val k = controlSlot.measure(Constraints())
            return@Layout line(n, k, n.width + gap + k.width, least)
        }
        val width = c.maxWidth
        if (column != null) {
            val shared = maxOf(column.width, natural).coerceAtMost(width)
            val n = nameSlot.measure(Constraints(maxWidth = shared))
            val k = controlSlot.measure(Constraints(maxWidth = (width - shared - gap).coerceAtLeast(0)))
            return@Layout line(n, k, width, least)
        }
        if (natural + gap + controlSlot.maxIntrinsicWidth(least) <= width) {
            val k = controlSlot.measure(Constraints(maxWidth = width - natural - gap))
            val n = nameSlot.measure(Constraints(maxWidth = width - gap - k.width))
            return@Layout line(n, k, width, least)
        }
        val n = nameSlot.measure(Constraints(maxWidth = width))
        val k = controlSlot.measure(Constraints(maxWidth = width))
        val under = n.height + GlimMetrics.space4.roundToPx()
        layout(width, maxOf(least, under + k.height)) {
            n.placeRelative(0, 0)
            k.placeRelative(width - k.width, under)
        }
    }
}

private fun MeasureScope.line(
    name: Placeable,
    control: Placeable,
    width: Int,
    least: Int,
) = maxOf(least, name.height, control.height).let { height ->
    layout(width, height) {
        name.placeRelative(0, (height - name.height) / 2)
        control.placeRelative(width - control.width, (height - control.height) / 2)
    }
}

private fun rowName(color: Color) = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = color).copy(lineHeight = 20.sp)

/** How a row stands: settled, a warning, a failure, running or resting. */
enum class GlimRowTone { Ok, Warn, Fail, Active, Idle }

/** A row that differs from the rest: a dot in the state's colour and neutral words, such as "Failed". */
@Immutable
data class GlimRowStatus(val label: String, val tone: GlimRowTone)

internal fun GlimColors.listRowFill(selected: Boolean, reached: Boolean): Color = when {
    selected -> accentSoft
    reached -> hover
    else -> Color.Transparent
}

internal fun GlimColors.listRowInk(selected: Boolean): Color = if (selected) accentInk else stoneText

/**
 * One row of a list. [lead] stands at its start, such as a [GlimGlyphTile]
 * or a [GlimAppTile], and [glyph] is the short way to a glyph tile there. The
 * tile fills with the accent while the row is reached. [meta] is a quiet line
 * under the name, [status] stands before the [value], and the value keeps a
 * column of fixed width at the end, so a status beside one row moves no
 * figure. [end] holds a control of the row's own, such as its switch. What
 * would break one of the name's words stands under the name instead. With
 * [onClick] the whole row opens, [onLongClick] is what a long press does,
 * named [longClickLabel], and a [selected] row lies on the accent wash.
 */
@Composable
fun GlimListRow(
    name: String,
    modifier: Modifier = Modifier,
    glyph: GlimGlyphData? = null,
    lead: (@Composable () -> Unit)? = null,
    meta: String? = null,
    status: GlimRowStatus? = null,
    value: String? = null,
    selected: Boolean = false,
    onClick: (() -> Unit)? = null,
    onLongClick: (() -> Unit)? = null,
    longClickLabel: String? = null,
    end: (@Composable RowScope.() -> Unit)? = null,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    var within by remember { mutableStateOf(false) }
    val focused by source.collectIsFocusedAsState()
    val lit = hovered || within
    val room = rememberAskRoom()
    val aside = Modifier.alpha(if (room.asking) 0f else 1f)
    val fade = tween<Color>(motion.controlDur, easing = motion.ease)
    val ground by animateColorAsState(colors.listRowFill(selected, lit), fade, label = "ground")
    val ink by animateColorAsState(colors.listRowInk(selected), fade, label = "ink")
    val sub by animateColorAsState(if (selected) colors.accentInk else colors.stoneTextSub, fade, label = "sub")
    val shape = glimOutline(colors.shape.control)
    val press = if (onClick == null && onLongClick == null) Modifier else Modifier.combinedClickable(
        source,
        indication = null,
        role = Role.Button,
        onLongClickLabel = longClickLabel,
        onLongClick = onLongClick,
        onClick = onClick ?: {},
    )
    Layout(
        {
            Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space5), verticalAlignment = Alignment.CenterVertically) {
                val start = lead ?: glyph?.let { { GlimGlyphTile(it) } }
                if (start != null) CompositionLocalProvider(LocalGlimTileLit provides lit, content = start)
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(GlimMetrics.space1)) {
                    Text(name, style = rowName(ink))
                    if (meta != null) Text(meta, Yielding, style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = sub))
                }
            }
            CompositionLocalProvider(LocalSnugButtons provides true, LocalAskRoom provides room) {
                Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space5), verticalAlignment = Alignment.CenterVertically) {
                    if (status != null) {
                        Row(aside, horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space3), verticalAlignment = Alignment.CenterVertically) {
                            GlimStatusDot(status.tone)
                            Text(status.label, maxLines = 1, style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = sub))
                        }
                    }
                    if (value != null) {
                        Text(
                            value,
                            aside.width(with(LocalDensity.current) { LIST_VALUE.toDp() }),
                            maxLines = 1,
                            textAlign = TextAlign.End,
                            style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = ink).copy(fontFeatureSettings = "tnum, lnum"),
                        )
                    }
                    if (end != null) Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space1), verticalAlignment = Alignment.CenterVertically, content = end)
                }
            }
        },
        modifier
            .fillMaxWidth()
            .heightIn(min = if (meta != null) ROW_H + GlimMetrics.space8 else ROW_H)
            .onFocusChanged { within = it.hasFocus }
            .glimFocusRing(focused, colors.shape.control, colors.focusRing)
            .glimSurface(ground, shape)
            .then(press)
            .then(if (selected || onLongClick != null) Modifier.semantics { this.selected = selected } else Modifier)
            .padding(horizontal = GlimMetrics.space4, vertical = if (meta != null) GlimMetrics.space3 else 0.dp)
            .then(room.here),
    ) { (words, rest), c ->
        val need = rest.maxIntrinsicWidth(Constraints.Infinity)
        val gap = if (need > 0) GlimMetrics.space5.roundToPx() else 0
        val width = if (c.hasBoundedWidth) c.maxWidth else words.maxIntrinsicWidth(Constraints.Infinity) + gap + need
        val room = width - gap - need
        if (room >= words.minIntrinsicWidth(Constraints.Infinity)) {
            return@Layout line(words.measure(Constraints.fixedWidth(room)), rest.measure(Constraints()), width, c.minHeight)
        }
        val edge = if (meta == null) GlimMetrics.space3.roundToPx() else 0
        val w = words.measure(Constraints.fixedWidth(width))
        val k = rest.measure(Constraints(maxWidth = width))
        val under = edge + w.height + GlimMetrics.space3.roundToPx()
        layout(width, under + k.height + edge) {
            w.placeRelative(0, edge)
            k.placeRelative(width - k.width, under)
        }
    }
}

// Text that claims no width of its own, so a long path under a name does not push the row's controls down.
private object Yielding : LayoutModifier {
    override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
        val placeable = measurable.measure(constraints)
        return layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }

    override fun IntrinsicMeasureScope.minIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = 0
}

/**
 * A row of a list whose rows can be picked: [key] is the row's place in
 * [selection]. A long press, named [selectLabel], picks it, and while
 * anything is picked a press turns its pick on or off instead of [onClick].
 */
@Composable
fun <K> GlimListRow(
    name: String,
    selection: GlimListSelection<K>,
    key: K,
    selectLabel: String,
    modifier: Modifier = Modifier,
    glyph: GlimGlyphData? = null,
    lead: (@Composable () -> Unit)? = null,
    meta: String? = null,
    status: GlimRowStatus? = null,
    value: String? = null,
    onClick: (() -> Unit)? = null,
    end: (@Composable RowScope.() -> Unit)? = null,
) = GlimListRow(
    name,
    modifier,
    glyph,
    lead,
    meta,
    status,
    value,
    selected = key in selection,
    onClick = if (selection.active) ({ selection.toggle(key) }) else onClick,
    onLongClick = { selection.toggle(key) },
    longClickLabel = selectLabel,
    end = end,
)

/**
 * The heading of a group in a grouped list: the fold button, the group's
 * [name], how its items stand and, at the end, its own action. [foldLabel]
 * names the fold button, such as "Fold Nightly", and a press hands
 * [onFold] the state it asks for. A [failed] state reads in the fault colour.
 */
@Composable
fun GlimListGroupHead(
    name: String,
    folded: Boolean,
    onFold: (Boolean) -> Unit,
    foldLabel: String,
    modifier: Modifier = Modifier,
    state: String? = null,
    failed: Boolean = false,
    end: (@Composable RowScope.() -> Unit)? = null,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val ground by animateColorAsState(if (hovered) colors.hover else Color.Transparent, tween(motion.controlDur, easing = motion.ease), label = "ground")
    val turn by animateFloatAsState(if (!folded) 0f else if (rtl) 90f else -90f, tween(motion.controlDur, easing = motion.ease), label = "turn")
    Row(
        modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space4),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(GlimMetrics.btnHKey)
                .glimFocusRing(focused, colors.shape.control, colors.focusRing)
                .glimSurface(ground, glimOutline(colors.shape.control))
                .clickable(source, indication = null, role = Role.Button) { onFold(!folded) }
                .semantics { contentDescription = foldLabel },
            contentAlignment = Alignment.Center,
        ) {
            GlimGlyph(GlimGlyphs.expand, Modifier.rotate(turn), size = 16.dp, color = if (hovered) colors.accentGlyphLit else colors.accentGlyph)
        }
        Text(name, maxLines = 1, overflow = TextOverflow.Ellipsis, style = glimType(GlimMetrics.textSection, GlimType.TRACKING_TITLE, GlimType.strong, colors.stoneText))
        if (state != null) {
            Text(
                state,
                Modifier.weight(1f),
                style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = if (failed) colors.statusFailText else colors.stoneTextSub),
            )
        } else {
            Spacer(Modifier.weight(1f))
        }
        if (end != null) Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space2), verticalAlignment = Alignment.CenterVertically, content = end)
    }
}
