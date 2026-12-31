package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.TextFieldBuffer
import androidx.compose.foundation.text.input.rememberTextFieldState
import androidx.compose.foundation.text.input.setTextAndPlaceCursorAtEnd
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.offset
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import kotlinx.coroutines.flow.drop

/** One unit a [GlimUnitField] offers, as `UnitChoice` in the core. The label may follow the number, such as "minute" and "minutes". */
@Immutable
data class GlimUnitChoice<U>(val value: U, val label: String)

/**
 * A whole number from [min] to [max] with its fixed [unit] inside the field,
 * such as "%", as `NumberField` with a unit on the web. [onChange] hears each
 * number in range, and an emptied field is 0 where 0 is allowed. [label] is
 * the accessible name, which the unit joins, and inside a [GlimFieldRow] the
 * row's name stands in for it. [error] opens as a line under the field.
 */
@Composable
fun GlimUnitField(
    value: Int,
    onChange: (Int) -> Unit,
    unit: String,
    modifier: Modifier = Modifier,
    label: String? = null,
    min: Int = 0,
    max: Int = 999,
    error: String? = null,
    enabled: Boolean = true,
) = NumberWithUnit(value, onChange, unit, modifier, label, min, max, error, enabled) {
    GlimText(
        unit,
        Modifier.clearAndSetSemantics {}.padding(end = GlimMetrics.space6),
        color = GlimTheme.colors.stoneTextSub,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
    )
}

/**
 * [GlimUnitField] with the unit picked inside the field, as `UnitField` on the
 * web, for a duration such as 5 minutes. A press on the unit opens [units]
 * under the field. [onUnitChange] hears the one picked and the number stays,
 * so 5 seconds become 5 minutes. [unitLabel] names the picker for a screen
 * reader, such as "Unit".
 */
@Composable
fun <U> GlimUnitField(
    value: Int,
    onChange: (Int) -> Unit,
    unit: U,
    onUnitChange: (U) -> Unit,
    units: List<GlimUnitChoice<U>>,
    unitLabel: String,
    modifier: Modifier = Modifier,
    label: String? = null,
    min: Int = 0,
    max: Int = 999,
    error: String? = null,
    enabled: Boolean = true,
) {
    var open by remember { mutableStateOf(false) }
    val source = remember { MutableInteractionSource() }
    val focused by source.collectIsFocusedAsState()
    val lit = open || focused
    val name = units.firstOrNull { it.value == unit }?.label.orEmpty()
    NumberWithUnit(
        value, onChange, name, modifier, label, min, max, error, enabled,
        active = lit,
        under = { width -> if (open) UnitList(units, unit, unitLabel, width, { onUnitChange(it); open = false }, { open = false }) },
    ) {
        val colors = GlimTheme.colors
        val motion = GlimTheme.motion
        val hovered by source.collectIsHoveredAsState()
        val ground by animateColorAsState(
            if (lit) colors.fieldPartStrong else if (hovered && enabled) colors.fieldPart else Color.Transparent,
            tween(motion.controlDur, easing = motion.ease),
            label = "ground",
        )
        val turn by animateFloatAsState(if (open) 180f else 0f, tween(motion.controlDur, easing = motion.ease), label = "turn")
        val ink = if (lit) colors.stoneText else colors.stoneTextSub
        Row(
            Modifier
                .heightIn(min = GlimMetrics.btnH)
                .glimSurface(ground, glimOutline(colors.shape.control))
                .clickable(source, indication = null, enabled = enabled, role = Role.DropdownList) { open = true }
                .semantics {
                    contentDescription = unitLabel
                    stateDescription = name
                }
                .padding(start = GlimMetrics.space4, end = GlimMetrics.space6),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space3),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // Every label takes part, so the field is as wide as the longest and picking a unit moves nothing.
            Box(Modifier.weight(1f, fill = false), contentAlignment = Alignment.CenterEnd) {
                for (each in units) {
                    val shown = if (each.value == unit) Modifier else Modifier.alpha(0f).clearAndSetSemantics {}
                    GlimText(each.label, shown, color = ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
            GlimGlyph(GlimGlyphs.expand, Modifier.rotate(turn), color = ink)
        }
    }
}

@Composable
private fun NumberWithUnit(
    value: Int,
    onChange: (Int) -> Unit,
    unitName: String,
    modifier: Modifier,
    label: String?,
    min: Int,
    max: Int,
    error: String?,
    enabled: Boolean,
    active: Boolean = false,
    under: @Composable (width: Dp) -> Unit = {},
    unit: @Composable () -> Unit,
) {
    val state = rememberTextFieldState(value.toString())
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    val current by rememberUpdatedState(value)
    val change by rememberUpdatedState(onChange)
    val range by rememberUpdatedState(min..max)
    // An app that stores the number on the side may hand an older one back while the next digit is typed.
    val pending = remember { ArrayDeque<Int>() }

    LaunchedEffect(state) {
        snapshotFlow { state.text.toString() }.drop(1).collect { text ->
            val n = if (text.isEmpty()) 0 else text.toIntOrNull()
            if (n == null || n !in range || n == (pending.lastOrNull() ?: current)) return@collect
            pending += n
            change(n)
        }
    }
    LaunchedEffect(value) {
        val back = pending.indexOf(value)
        if (back >= 0) {
            repeat(back + 1) { pending.removeFirst() }
        } else {
            pending.clear()
            if (state.text.toString() != value.toString()) state.setTextAndPlaceCursorAtEnd(value.toString())
        }
    }
    LaunchedEffect(focused) {
        if (!focused && state.text.toString() != current.toString()) state.setTextAndPlaceCursorAtEnd(current.toString())
    }

    val density = LocalDensity.current
    val digits = max.toString().length
    // Android scales large sizes less, so the digits are counted after one has been scaled.
    val room = with(density) { DIGIT.toDp() } * digits + GlimMetrics.space6 * 2
    var width by remember { mutableIntStateOf(0) }
    Column(modifier.widthIn(min = FIELD_W).width(IntrinsicSize.Max)) {
        Box(Modifier.onSizeChanged { width = it.width }) {
            FieldBox(
                state,
                listOfNotNull(label ?: LocalGlimFieldName.current, unitName).joinToString(),
                error = error,
                enabled = enabled,
                inputTransformation = remember(digits) { Digits(digits) },
                interaction = interaction,
                active = active,
            ) { number -> NumberThenUnit(room, number, unit) }
            under(with(density) { width.toDp() })
        }
        // With no width of its own a long error wraps under the field instead of widening it.
        FieldErrorLine(error, Modifier.fillMaxWidth().width(0.dp))
    }
}

/** Sets [unit] at the end and gives [number] the rest, at least [room], so a long unit is cut before a digit is. */
@Composable
private fun NumberThenUnit(room: Dp, number: @Composable () -> Unit, unit: @Composable () -> Unit) {
    Layout({ Box { number() }; Box { unit() } }) { (numberSlot, unitSlot), c ->
        val least = room.roundToPx()
        val end = unitSlot.measure(Constraints(maxWidth = c.maxWidth).offset(horizontal = -least))
        val rest = if (c.hasBoundedWidth) c.maxWidth - end.width else least
        val start = numberSlot.measure(Constraints.fixedWidth(rest))
        val height = maxOf(c.minHeight, start.height, end.height)
        layout(rest + end.width, height) {
            start.placeRelative(0, (height - start.height) / 2)
            end.placeRelative(rest, (height - end.height) / 2)
        }
    }
}

@Composable
private fun <U> UnitList(units: List<GlimUnitChoice<U>>, unit: U, label: String, width: Dp, onPick: (U) -> Unit, onClose: () -> Unit) {
    val gap = with(LocalDensity.current) { GlimMetrics.space2.roundToPx() }
    Popup(remember(gap) { UnderField(gap) }, onClose, PopupProperties(focusable = true)) {
        val colors = GlimTheme.colors
        val motion = GlimTheme.motion
        val grow = remember { Animatable(if (motion == GlimMotion.Off) 1f else 0f) }
        LaunchedEffect(Unit) { grow.animateTo(1f, tween(motion.checkDur, easing = motion.spring)) }
        Column(
            Modifier
                .semantics { paneTitle = label }
                .graphicsLayer {
                    alpha = grow.value.coerceIn(0f, 1f)
                    scaleX = 0.96f + 0.04f * grow.value
                    scaleY = scaleX
                }
                .glimSurface(colors.surfaceOverlay, glimOutline(colors.shape.card), GlimTheme.lighting.float)
                .width(IntrinsicSize.Max)
                .widthIn(min = width, max = LIST_MAX_W)
                .heightIn(max = LIST_MAX_H)
                .verticalScroll(rememberScrollState())
                .padding(GlimMetrics.space2)
                .selectableGroup(),
        ) {
            for (each in units) {
                val chosen = each.value == unit
                val source = remember { MutableInteractionSource() }
                val hovered by source.collectIsHoveredAsState()
                val focused by source.collectIsFocusedAsState()
                Box(
                    Modifier
                        .fillMaxWidth()
                        .heightIn(min = OPTION_H)
                        .glimSurface(colors.listRowFill(chosen, hovered || focused), glimOutline(colors.shape.control))
                        .selectable(chosen, source, indication = null, role = Role.RadioButton) { onPick(each.value) }
                        .padding(horizontal = GlimMetrics.space6, vertical = GlimMetrics.space4),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    GlimText(each.label, weight = if (chosen) GlimType.strong else GlimType.regular, color = colors.listRowInk(chosen))
                }
            }
        }
    }
}

/**
 * Under the field, [gap] pixels away, and ending where the field ends. Over it
 * where the window has no room below, and beside it in a window too low for both.
 */
internal class UnderField(private val gap: Int) : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val ltr = layoutDirection == LayoutDirection.Ltr
        val below = anchorBounds.bottom + gap
        val above = anchorBounds.top - gap - popupContentSize.height
        val fits = below + popupContentSize.height <= windowSize.height
        val beside = if (ltr) anchorBounds.left - gap - popupContentSize.width else anchorBounds.right + gap
        val x = when {
            !fits && above < 0 && beside >= 0 && beside + popupContentSize.width <= windowSize.width -> beside
            ltr -> anchorBounds.right - popupContentSize.width
            else -> anchorBounds.left
        }
        val y = when {
            fits -> below
            above >= 0 -> above
            else -> (anchorBounds.center.y - popupContentSize.height / 2).coerceIn(gap, (windowSize.height - popupContentSize.height - gap).coerceAtLeast(gap))
        }
        return IntOffset(
            x.coerceIn(0, (windowSize.width - popupContentSize.width).coerceAtLeast(0)),
            y.coerceIn(0, (windowSize.height - popupContentSize.height).coerceAtLeast(0)),
        )
    }
}

private class Digits(private val most: Int) : InputTransformation {
    override val keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)

    override fun TextFieldBuffer.transformInput() {
        if (length > most || asCharSequence().any { !it.isDigit() }) revertAllChanges()
    }
}

private val FIELD_W = 144.dp
private val DIGIT = 10.sp
private val OPTION_H = 44.dp
private val LIST_MAX_W = 352.dp
private val LIST_MAX_H = 384.dp
