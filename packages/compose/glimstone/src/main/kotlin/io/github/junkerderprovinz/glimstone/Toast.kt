package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.hoverable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp

/** What a toast reports; the state hue shows only in its mark. */
enum class GlimToastSeverity { Success, Warn, Fail }

/** The one button a toast may carry, such as Undo. A press runs it and dismisses the toast. */
class GlimToastAction(val label: String, val onClick: () -> Unit)

/** How long a toast without an action stays: long enough to read, short enough not to pile up. */
const val GLIM_TOAST_DURATION_MS = 4000L

/** The most toasts that stand at once, so a held key cannot grow the stack off the screen. */
const val GLIM_MAX_VISIBLE_TOASTS = 4

// The older toasts that show their edge behind the newest; deeper ones are buried.
private const val TOAST_EDGES = 2

internal class GlimToast(
    val id: Long,
    val title: String?,
    val message: String,
    val severity: GlimToastSeverity,
    val action: GlimToastAction?,
) {
    var remaining = GLIM_TOAST_DURATION_MS
    var hovered by mutableStateOf(false)
    var focused by mutableStateOf(false)
    var leaving by mutableStateOf(false)
    var height by mutableIntStateOf(0)

    val running get() = action == null && !hovered && !focused && !leaving
}

/**
 * The toasts a [GlimToastHost] shows. Call [show] from anywhere, a click
 * included; toasts stack rather than replace each other.
 */
@Stable
class GlimToastState {
    internal val toasts = mutableStateListOf<GlimToast>()
    internal var polite by mutableStateOf("")
    internal var assertive by mutableStateOf("")
    private var next = 0L

    /**
     * Shows a toast. With an [action] it stays until it is pressed or
     * dismissed; without one it leaves after four seconds, and hover or focus
     * holds what is left. A [title] leads in the text colour over a quieter
     * [message]. A failure is read out at once, everything else politely.
     */
    fun show(
        message: String,
        severity: GlimToastSeverity = GlimToastSeverity.Success,
        title: String? = null,
        action: GlimToastAction? = null,
    ) {
        // Over the cap the oldest running toasts go first: a held one is being read.
        var drop = toasts.size + 1 - GLIM_MAX_VISIBLE_TOASTS
        toasts.filter { it.running }.take(drop.coerceAtLeast(0)).forEach { toasts.remove(it); drop-- }
        repeat(drop.coerceAtLeast(0)) { toasts.removeAt(0) }
        toasts += GlimToast(next++, title, message, severity, action)
        val words = if (title != null) "$title. $message" else message
        if (severity == GlimToastSeverity.Fail) assertive = words else polite = words
    }

    internal fun remove(toast: GlimToast) {
        toasts.remove(toast)
    }
}

/**
 * The corner the toasts of [state] stand in, at the bottom end of the room it
 * is given, so it belongs at the top of the screen's layout over the page. The
 * newest stands in front and the two before it show their edge; under the
 * pointer or the focus the stack fans out. A host up to 600dp wide, as on a
 * phone, gives the newest two its whole width.
 */
@Composable
fun GlimToastHost(state: GlimToastState, modifier: Modifier = Modifier, dismissLabel: String = "Dismiss") {
    BoxWithConstraints(modifier.fillMaxSize()) {
        val phone = maxWidth <= 600.dp
        Region(state.polite, LiveRegionMode.Polite)
        Region(state.assertive, LiveRegionMode.Assertive)

        val shown = if (phone) state.toasts.takeLast(2) else state.toasts.toList()
        if (shown.isNotEmpty()) Stack(state, shown, phone, maxWidth - 32.dp, dismissLabel)
    }
}

@Composable
private fun BoxScope.Stack(state: GlimToastState, shown: List<GlimToast>, phone: Boolean, widest: Dp, dismissLabel: String) {
    val stack = remember { MutableInteractionSource() }
    val hovered by stack.collectIsHoveredAsState()
    var focused by remember { mutableStateOf(false) }
    val fanned = hovered || focused
    val gap = with(LocalDensity.current) { GlimMetrics.space5.roundToPx() }
    val edge = with(LocalDensity.current) { GlimMetrics.space4.roundToPx() }
    val front = shown.last().height
    val room = if (fanned) shown.sumOf { it.height } + gap * (shown.size - 1)
    else front + edge * minOf(shown.size - 1, TOAST_EDGES)

    Box(
        Modifier
            .align(Alignment.BottomEnd)
            .then(if (phone) Modifier.fillMaxWidth() else Modifier)
            .padding(if (phone) GlimMetrics.space4 else GlimMetrics.space8)
            .hoverable(stack)
            .onFocusChanged { focused = it.hasFocus }
            .defaultMinSize(minHeight = with(LocalDensity.current) { room.toDp() }),
        contentAlignment = Alignment.BottomEnd,
    ) {
        // How far each card rises when the stack fans out: the cards in front of it and their gaps.
        val lifts = shown.indices.map { i -> shown.drop(i + 1).sumOf { it.height + gap } }
        // The oldest first, so the newest is drawn and hit on top.
        shown.forEachIndexed { i, toast ->
            key(toast.id) { ToastCard(toast, state, shown.size - 1 - i, fanned, front, lifts[i], phone, widest, dismissLabel) }
        }
    }
}

// A region that never leaves the page, so a change of its words is read out.
@Composable
private fun Region(words: String, mode: LiveRegionMode) {
    Box(Modifier.size(1.dp).semantics {
        liveRegion = mode
        if (words.isNotEmpty()) contentDescription = words
    })
}

@Composable
private fun ToastCard(
    toast: GlimToast,
    state: GlimToastState,
    depth: Int,
    fanned: Boolean,
    frontHeight: Int,
    lift: Int,
    phone: Boolean,
    widest: Dp,
    dismissLabel: String,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val density = LocalDensity.current
    val side = if (LocalLayoutDirection.current == LayoutDirection.Rtl) -1f else 1f
    val slide = with(density) { motion.toastSlide.toPx() } * side

    val enter = remember { Animatable(if (motion.toastDur == 0) 1f else 0f) }
    LaunchedEffect(Unit) { enter.animateTo(1f, tween(motion.toastDur, easing = LinearEasing)) }
    val leave = remember { Animatable(0f) }
    LaunchedEffect(toast.leaving) {
        if (!toast.leaving) return@LaunchedEffect
        if (motion.toastDur > 0) leave.animateTo(1f, tween(motion.toastDur * 2 / 3, easing = GlimLeaveEase))
        state.remove(toast)
    }
    // Counted on the frame clock, so a pause keeps what is left instead of starting over.
    LaunchedEffect(toast.running) {
        if (!toast.running) return@LaunchedEffect
        var last = withFrameMillis { it }
        while (toast.remaining > 0) {
            val now = withFrameMillis { it }
            toast.remaining -= now - last
            last = now
        }
        toast.leaving = true
    }

    val behind = depth in 1..TOAST_EDGES && !fanned
    val buried = depth > TOAST_EDGES && !fanned
    val move = tween<Float>(motion.pageDur, easing = motion.spring)
    val rise by animateFloatAsState(
        when {
            depth == 0 -> 0f
            fanned -> -lift.toFloat()
            else -> -with(density) { GlimMetrics.space4.toPx() } * minOf(depth, TOAST_EDGES)
        },
        move,
        label = "rise",
    )
    val shrink by animateFloatAsState(if (behind || buried) 1f - minOf(depth, TOAST_EDGES) * 0.04f else 1f, move, label = "shrink")
    val shade = tween<Float>(motion.fadeDur, easing = motion.ease)
    val shown by animateFloatAsState(if (buried) 0f else 1f, shade, label = "shown")
    val inner by animateFloatAsState(if (behind || buried) 0f else 1f, shade, label = "inner")

    val dismiss = { toast.leaving = true }
    val hover = remember { MutableInteractionSource() }
    val hovered by hover.collectIsHoveredAsState()
    SideEffect { toast.hovered = hovered }

    Row(
        Modifier
            .graphicsLayer {
                val e = enter.value
                val l = leave.value
                translationX = slide * (1f - motion.toastEase.transform(e)) + slide * l
                translationY = rise
                scaleX = shrink
                scaleY = shrink
                transformOrigin = TransformOrigin(0.5f, 0f)
                alpha = shown * EaseOut.transform(e) * (1f - l)
            }
            .then(if (phone) Modifier.fillMaxWidth() else Modifier.width(384.dp).widthIn(max = widest))
            .glimSurface(colors.surfaceOverlay, glimOutline(colors.shape.card), GlimTheme.lighting.float)
            .clipToBounds()
            .layout { measurable, constraints ->
                // Behind the newest a card takes its height, so only its edge shows.
                val placeable = measurable.measure(constraints.copy(minHeight = 0, maxHeight = Int.MAX_VALUE))
                if (toast.height != placeable.height) toast.height = placeable.height
                val tall = if ((behind || buried) && frontHeight > 0) frontHeight else placeable.height
                layout(placeable.width, tall) { placeable.place(0, 0) }
            }
            .hoverable(hover)
            .onFocusChanged { toast.focused = it.hasFocus }
            .onKeyEvent {
                val escape = it.key == Key.Escape && it.type == KeyEventType.KeyDown
                if (escape) dismiss()
                escape
            }
            .padding(horizontal = GlimMetrics.space7, vertical = GlimMetrics.space6)
            .alpha(inner),
        horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space5),
        verticalAlignment = Alignment.Top,
    ) {
        GlimStatusMark(toast.severity.kind, Modifier.padding(top = GlimMetrics.space1))
        Column(Modifier.weight(1f)) {
            val line = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneText).copy(lineHeight = GlimFeedbackLine)
            if (toast.title != null) {
                Text(toast.title, style = line.copy(fontWeight = GlimType.strong))
                Text(
                    softBreaks(toast.message),
                    Modifier.padding(top = GlimMetrics.space1),
                    style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = colors.stoneTextMuted).copy(lineHeight = GlimFeedbackLine),
                )
            } else {
                Text(softBreaks(toast.message), style = line)
            }
            val action = toast.action
            if (action != null) {
                GlimButton(
                    action.label,
                    { action.onClick(); dismiss() },
                    Modifier.align(Alignment.End).padding(top = GlimMetrics.space4),
                    tone = GlimTone.Subtle,
                )
            }
        }
        GlimDismiss(dismissLabel, dismiss, box = 0.dp, bleed = GlimMetrics.space1 / 2)
    }
}

private val EaseOut = CubicBezierEasing(0f, 0f, 0.58f, 1f)

private val GlimToastSeverity.kind
    get() = when (this) {
        GlimToastSeverity.Success -> GlimStatusKind.Ok
        GlimToastSeverity.Warn -> GlimStatusKind.Warn
        GlimToastSeverity.Fail -> GlimStatusKind.Fail
    }

// A path breaks after a slash, at a folder rather than inside a name.
private fun softBreaks(message: String) = message.replace("/", "/\u200B").replace("\\", "\\\u200B")
