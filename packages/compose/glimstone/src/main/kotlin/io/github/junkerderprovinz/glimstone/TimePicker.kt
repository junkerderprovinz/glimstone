package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.Crossfade
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.snapping.rememberSnapFlingBehavior
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.BiasAlignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/** The test tag of the clock face. */
object GlimTimePickerTags {
    const val FACE = "glim-time-face"
}

/**
 * A field with a time of day, as `TimePicker` on the web. The time is in
 * minutes since midnight. On a phone a press opens a [GlimSheet] under the
 * field's name with a wheel for the hours and one for the minutes, and
 * [onChange] hears the new time on Apply. In a window from 600dp on it opens a
 * clock face under the field instead, whose hand picks the hour and then the
 * minute, and [onChange] hears each pick. The minutes move by [minuteStep].
 * [label] is the accessible name and the sheet's title, and inside a
 * [GlimFieldRow] the row's name stands in for it.
 */
@Composable
fun GlimTimePicker(
    minutes: Int,
    onChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
    label: String? = null,
    minuteStep: Int = 1,
    enabled: Boolean = true,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val name = label ?: LocalGlimFieldName.current.orEmpty()
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    var open by remember { mutableStateOf(false) }
    var opened by remember { mutableIntStateOf(0) }
    val density = LocalDensity.current
    val phone = with(density) { LocalWindowInfo.current.containerSize.width.toDp() } < PHONE
    val ground by animateColorAsState(
        when {
            open || focused -> if (colors.isLight) colors.accentSoft else colors.fieldFocus
            hovered && enabled -> colors.fieldHover
            else -> colors.fieldRest
        },
        tween(motion.contentDur, easing = motion.ease),
        label = "ground",
    )
    Box(modifier) {
        Row(
            Modifier
                .alpha(if (enabled) 1f else 0.5f)
                .glimSurface(ground, glimOutline(colors.shape.control), colors.fieldSink)
                .clickable(source, indication = null, enabled = enabled, role = Role.Button) {
                    opened++
                    open = true
                }
                .semantics {
                    contentDescription = name
                    stateDescription = clockText(minutes)
                }
                .heightIn(min = GlimMetrics.btnH)
                .padding(horizontal = GlimMetrics.space6),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space4),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlimGlyph(GlimGlyphs.clock, color = colors.stoneTextSub)
            GlimText(clockText(minutes), Modifier.clearAndSetSemantics {}, maxLines = 1)
        }
        if (phone) {
            TimeSheet(open, opened, name, minutes, minuteStep, onChange) { open = false }
        } else if (open) {
            val gap = with(density) { GlimMetrics.space2.roundToPx() }
            Popup(remember(gap) { UnderField(gap) }, { open = false }, PopupProperties(focusable = true)) {
                Clock(name, minutes, minuteStep, onChange) { open = false }
            }
        }
    }
}

/** The wheels in a sheet. Each opening starts over from [time]. */
@Composable
private fun TimeSheet(open: Boolean, opening: Int, title: String, time: Int, minuteStep: Int, onApply: (Int) -> Unit, onClose: () -> Unit) {
    val words = GlimTheme.words.time
    val hours = remember(opening) { WheelState(ClockFace.Hours.wheel(ClockFace.Hours.of(time), minuteStep), ClockFace.Hours.of(time)) }
    val minutes = remember(opening) { WheelState(ClockFace.Minutes.wheel(ClockFace.Minutes.of(time), minuteStep), ClockFace.Minutes.of(time)) }
    val apply = GlimSheetAction(
        words.apply,
        {
            val picked = hours.value * 60 + minutes.value
            if (picked != time) onApply(picked)
            true
        },
        GlimGlyphs.check,
        primary = true,
    )
    GlimSheet(open, title, onClose, actions = listOf(apply), cancelLabel = words.cancel) {
        val colors = GlimTheme.colors
        val row = with(LocalDensity.current) { maxOf(ROW, ROW_LINE.toDp()) }
        // A time reads left to right in every language.
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Box(Modifier.fillMaxWidth().height(row).glimSurface(colors.accentSoft, glimOutline(colors.shape.control)))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Wheel(words.hour, hours, row)
                    GlimText(":", Modifier.padding(horizontal = GlimMetrics.space2).clearAndSetSemantics {}, GlimTextStep.Status, color = colors.stoneTextMuted)
                    Wheel(words.minute, minutes, row)
                }
            }
        }
    }
}

/** A wheel of [values] that repeats them far past any fling, with [start] in the band. */
private class WheelState(val values: List<Int>, start: Int) {
    val turns = 2 * FLING_ROWS / values.size + 1
    val list = LazyListState(turns / 2 * values.size + values.indexOf(start))
    var rowPx = 0f

    // The row a turn is on its way to, which counts as picked before it arrives.
    private var aim by mutableStateOf<Int?>(null)

    /** The row in the band. */
    val row: Int get() = aim ?: (list.firstVisibleItemIndex + if (list.firstVisibleItemScrollOffset * 2 > rowPx) 1 else 0)
    val value: Int get() = values[row % values.size]

    suspend fun turnTo(row: Int, motion: GlimMotion) {
        aim = row
        try {
            val way = (row - list.firstVisibleItemIndex) * rowPx - list.firstVisibleItemScrollOffset
            if (motion != GlimMotion.Off) list.animateScrollBy(way, tween(motion.pageDur, easing = motion.ease))
            list.scrollToItem(row)
        } finally {
            if (aim == row) aim = null
        }
    }

    /** The row closest to the band with the value closest to [value]. */
    fun rowOf(value: Float): Int = nearestRow(row, values.indices.minBy { abs(values[it] - value) }, values.size)
}

@Composable
private fun Wheel(label: String, state: WheelState, row: Dp) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val scope = rememberCoroutineScope()
    val source = remember { MutableInteractionSource() }
    val focused by source.collectIsFocusedAsState()
    state.rowPx = with(LocalDensity.current) { row.roundToPx().toFloat() }
    val turnTo: (Int) -> Unit = { scope.launch { state.turnTo(it, motion) } }
    val values = state.values
    Box(
        Modifier
            .size(WHEEL_W, row * ROWS)
            .onPreviewKeyEvent { e ->
                val step = when (e.key) {
                    Key.DirectionUp -> -1
                    Key.DirectionDown -> 1
                    else -> return@onPreviewKeyEvent false
                }
                if (e.type == KeyEventType.KeyDown) turnTo(state.row + step)
                true
            }
            .focusable(interactionSource = source)
            .clearAndSetSemantics {
                contentDescription = label
                stateDescription = twoDigits(state.value)
                progressBarRangeInfo = ProgressBarRangeInfo(state.value.toFloat(), 0f..values.last().toFloat(), (values.size - 2).coerceAtLeast(0))
                setProgress { turnTo(state.rowOf(it)); true }
            },
        contentAlignment = Alignment.Center,
    ) {
        LazyColumn(
            Modifier
                .fillMaxSize()
                .graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)
                .drawWithContent {
                    drawContent()
                    drawRect(FADE, blendMode = BlendMode.DstIn)
                }
                .pointerInput(state) {
                    detectTapGestures { turnTo(state.row + ((it.y - size.height / 2f) / state.rowPx).roundToInt()) }
                },
            state.list,
            contentPadding = PaddingValues(vertical = row * (ROWS / 2)),
            flingBehavior = rememberSnapFlingBehavior(state.list),
        ) {
            items(state.turns * values.size) { i ->
                val chosen = i == state.row
                Box(Modifier.fillMaxWidth().height(row), contentAlignment = Alignment.Center) {
                    GlimText(
                        twoDigits(values[i % values.size]),
                        step = GlimTextStep.Status,
                        weight = if (chosen) GlimType.strong else GlimType.regular,
                        color = if (chosen) colors.stoneText else colors.stoneTextMuted,
                        maxLines = 1,
                    )
                }
            }
        }
        Box(Modifier.fillMaxWidth().height(row).glimFocusRing(focused, colors.shape.control, colors.focusRing, gap = 0.dp))
    }
}

@Composable
private fun Clock(name: String, minutes: Int, minuteStep: Int, onPick: (Int) -> Unit, close: () -> Unit) {
    val colors = GlimTheme.colors
    val words = GlimTheme.words.time
    var time by remember { mutableIntStateOf(minutes) }
    var face by remember { mutableStateOf(ClockFace.Hours) }
    val set = { half: ClockFace, value: Int ->
        time = half.put(time, value)
        onPick(time)
    }
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Column(
            Modifier
                .semantics { paneTitle = name }
                .glimSurface(colors.surfaceOverlay, glimOutline(colors.shape.card), GlimTheme.lighting.float)
                .padding(GlimMetrics.space6),
            Arrangement.spacedBy(GlimMetrics.space6),
            Alignment.CenterHorizontally,
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space2), verticalAlignment = Alignment.CenterVertically) {
                Half(words.hour, ClockFace.Hours, time, face == ClockFace.Hours, 1, { face = it }, set)
                GlimText(":", Modifier.clearAndSetSemantics {}, GlimTextStep.Status, color = colors.stoneTextMuted)
                Half(words.minute, ClockFace.Minutes, time, face == ClockFace.Minutes, minuteStep, { face = it }, set)
            }
            Dial(face, face.of(time), minuteStep, { time = face.put(time, it) }) {
                onPick(time)
                if (face == ClockFace.Hours) face = ClockFace.Minutes else close()
            }
        }
    }
}

@Composable
private fun Half(label: String, face: ClockFace, time: Int, on: Boolean, step: Int, onFace: (ClockFace) -> Unit, onSet: (ClockFace, Int) -> Unit) {
    val colors = GlimTheme.colors
    val value = face.of(time)
    val last = face.last / step * step
    Box(
        Modifier
            .size(64.dp, 48.dp)
            .glimSurface(if (on) colors.accentSoft else Color.Transparent, glimOutline(colors.shape.control))
            .clickable(remember { MutableInteractionSource() }, indication = null, role = Role.Tab) { onFace(face) }
            .semantics(mergeDescendants = true) {
                contentDescription = label
                stateDescription = twoDigits(value)
                selected = on
                progressBarRangeInfo = ProgressBarRangeInfo(value.toFloat(), 0f..last.toFloat(), (last / step - 1).coerceAtLeast(0))
                setProgress { onSet(face, ((it / step).roundToInt() * step).coerceIn(0, last)); true }
            },
        contentAlignment = Alignment.Center,
    ) { GlimText(twoDigits(value), Modifier.clearAndSetSemantics {}, GlimTextStep.Status, GlimType.strong, maxLines = 1) }
}

// The halves above carry every value for a screen reader, so the face stays silent.
@Composable
private fun Dial(face: ClockFace, value: Int, minuteStep: Int, onPoint: (Int) -> Unit, onDone: () -> Unit) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val point by rememberUpdatedState(onPoint)
    val done by rememberUpdatedState(onDone)
    val shown by rememberUpdatedState(face)
    val step by rememberUpdatedState(minuteStep)
    var turn by remember { mutableFloatStateOf(face.angleOf(value)) }
    turn = nearestTurn(turn, face.angleOf(value))
    val angle by animateFloatAsState(turn, tween(motion.controlDur, easing = motion.spring), label = "hand")
    val reach by animateFloatAsState(if (face.isInner(value)) ClockFace.INNER else ClockFace.OUTER, tween(motion.controlDur, easing = motion.spring), label = "reach")
    val marked = value in face.marks
    Box(
        Modifier
            .testTag(GlimTimePickerTags.FACE)
            .size(FACE)
            .clip(CircleShape)
            .background(colors.fieldPart)
            .pointerInput(Unit) {
                awaitEachGesture {
                    var at = awaitFirstDown()
                    val middle = size.width / 2f
                    while (true) {
                        at.consume()
                        point(shown.valueAt(at.position.x / middle - 1, at.position.y / middle - 1, step))
                        if (!at.pressed) break
                        at = awaitPointerEvent().changes.firstOrNull { it.id == at.id } ?: return@awaitEachGesture
                    }
                    done()
                }
            }
            .drawBehind {
                val radius = size.width / 2
                val radians = Math.toRadians(angle.toDouble())
                val tip = center + Offset((sin(radians) * reach * radius).toFloat(), (-cos(radians) * reach * radius).toFloat())
                drawLine(colors.accent, center, tip, 2.dp.toPx())
                drawCircle(colors.accent, 4.dp.toPx(), center)
                drawCircle(colors.accent, NUMBER.toPx() / 2, tip)
                if (!marked) drawCircle(colors.accentContrast, 2.5.dp.toPx(), tip)
            }
            .clearAndSetSemantics {},
    ) {
        Crossfade(face, animationSpec = tween(motion.fadeDur), label = "face") { current ->
            Box(Modifier.fillMaxSize()) {
                for (mark in current.marks) Mark(current, mark, current == face && mark == value)
            }
        }
    }
}

@Composable
private fun BoxScope.Mark(face: ClockFace, value: Int, chosen: Boolean) {
    val colors = GlimTheme.colors
    val inner = face.isInner(value)
    val radians = Math.toRadians(face.angleOf(value).toDouble())
    // The alignment moves the box within what it leaves free, so the ring's share of the radius grows by that much.
    val reach = (if (inner) ClockFace.INNER else ClockFace.OUTER) * (FACE / (FACE - NUMBER))
    Box(
        Modifier.size(NUMBER).align(BiasAlignment((sin(radians) * reach).toFloat(), (-cos(radians) * reach).toFloat())),
        contentAlignment = Alignment.Center,
    ) {
        GlimText(
            if (face == ClockFace.Hours && !inner) "$value" else twoDigits(value),
            step = if (inner) GlimTextStep.Meta else GlimTextStep.Body,
            weight = if (chosen) GlimType.strong else GlimType.regular,
            color = if (chosen) colors.accentContrast else if (inner) colors.stoneTextSub else colors.stoneText,
            maxLines = 1,
        )
    }
}

// Under this a window is a phone's, as the web's Sheet has it.
private val PHONE = 600.dp
private const val ROWS = 5
private val ROW = 48.dp
private val ROW_LINE = 32.sp
private val WHEEL_W = 88.dp
private const val FLING_ROWS = 5000
private val FADE = Brush.verticalGradient(0f to Color.Transparent, 0.38f to Color.Black, 0.62f to Color.Black, 1f to Color.Transparent)
private val FACE = 240.dp
private val NUMBER = 36.dp
