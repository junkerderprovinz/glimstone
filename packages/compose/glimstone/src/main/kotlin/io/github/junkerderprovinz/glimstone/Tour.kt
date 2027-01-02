package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateRectAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.FlowRowScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionOnScreen
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.Hyphens
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import kotlin.math.min
import kotlin.math.roundToInt

/** A step's own button, such as Open, which stands quiet before Back. */
@Immutable
class GlimTourAction(val label: String, val onClick: () -> Unit)

/** One step of a [GlimTour]: what it is called, what it says, the key of the part it points at and its own [action], if any. */
@Immutable
class GlimTourStep(val title: String, val text: String, val target: Any? = null, val action: GlimTourAction? = null)

/** Where the parts a tour points at stand, as [glimTourTarget] reports them. */
@Stable
class GlimTourState internal constructor() {
    internal val targets = mutableStateMapOf<Any, Pair<Rect, Dp>>()
}

@Composable
fun rememberGlimTourState(): GlimTourState = remember { GlimTourState() }

/** Marks a part as the target [key] of a tour step; [corner] is the part's own, which the spotlight keeps. */
fun Modifier.glimTourTarget(tour: GlimTourState, key: Any, corner: Dp = 0.dp): Modifier = onGloballyPositioned {
    tour.targets[key] = Rect(it.positionOnScreen(), it.size.toSize()) to corner
}

/** How far the spotlight stands off its target, as `TOUR_SPOTLIGHT_GAP` in the core. */
internal val GlimTourSpotlightGap = 6.dp

internal data class GlimTourHole(val rect: Rect, val corner: Float)

/** The spotlight round a target: grown by the gap, its corner too, so the ring keeps the target's shape all round. */
internal fun glimTourHole(target: Rect, corner: Float, gap: Float) = GlimTourHole(target.inflate(gap), corner + gap)

/**
 * Where the step's window of [box] goes in a [window]: under the [hole] where
 * it fits and over it where it does not, centred on it but inside the
 * [margin], and in the middle for a step without a target.
 */
internal fun glimTourPlace(hole: Rect?, window: Size, box: Size, gap: Float, margin: Float): Offset {
    if (hole == null) return Offset((window.width - box.width) / 2, (window.height - box.height) / 2)
    val x = (hole.center.x - box.width / 2).coerceIn(margin, (window.width - box.width - margin).coerceAtLeast(margin))
    val below = hole.bottom + gap
    val y = if (below + box.height <= window.height - margin) below else (hole.top - gap - box.height).coerceAtLeast(margin)
    return Offset(x, y)
}

/**
 * A short walk through a screen, as `Tour` on the web, such as the first start
 * of a page. The screen behind is darkened with the part a step points at left
 * clear and ringed in the accent, and the step is a small window beside it:
 * its title in the notch, a row of dots for where the tour stands, and a foot
 * with Skip at the start and the step's own action, Back, and Next or Close at
 * the end. A press on the part a step points at does that action too. Turning
 * [open] on starts at the first step; Skip, the last step's Close and Back on
 * the device end it through [onClose], and [onStep] hears the place of each
 * step it walks to, counted from 0.
 */
@Composable
fun GlimTour(tour: GlimTourState, steps: List<GlimTourStep>, open: Boolean, onClose: () -> Unit, onStep: (Int) -> Unit = {}) {
    var at by remember { mutableIntStateOf(0) }
    val report by rememberUpdatedState(onStep)
    LaunchedEffect(open) {
        if (open && steps.isNotEmpty()) {
            at = 0
            report(0)
        }
    }
    if (!open || steps.isEmpty()) return
    Dialog(onClose, DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)) {
        TourLayer(tour, steps, at, { at = it; report(it) }, onClose)
    }
}

/** The scrim, the spotlight and the step's window of a [GlimTour], over whatever window it is drawn in. */
@Composable
internal fun TourLayer(tour: GlimTourState, steps: List<GlimTourStep>, at: Int, onMove: (Int) -> Unit, onClose: () -> Unit) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val words = GlimTheme.words.tour
    val step = steps[at.coerceIn(steps.indices)]
    val glideDur = (motion.pageDur * 1.6f).roundToInt()
    var origin by remember { mutableStateOf(Offset.Zero) }
    val target = step.target?.let { tour.targets[it] }
    val density = LocalDensity.current
    val gap = with(density) { GlimTourSpotlightGap.toPx() }
    val cornerPx = with(density) { (target?.second ?: 0.dp).toPx() }
    val hole = target?.let { glimTourHole(it.first.translate(-origin), cornerPx, gap) }
    val rect by animateRectAsState(hole?.rect ?: Rect.Zero, tween(glideDur, easing = motion.ease), label = "hole")
    val corner by animateFloatAsState(hole?.corner ?: 0f, tween(glideDur, easing = motion.ease), label = "corner")
    val fade = remember { Animatable(if (motion == GlimMotion.Off) 1f else 0f) }
    LaunchedEffect(Unit) { fade.animateTo(1f, tween(motion.fadeDur, easing = EASE_OUT)) }

    Box(Modifier.fillMaxSize().onGloballyPositioned { origin = it.positionOnScreen() }) {
        Canvas(
            Modifier
                .fillMaxSize()
                // The screen behind sits in a window of its own, so a press on the marked part does the step's action here.
                .pointerInput(hole, step) {
                    detectTapGestures { at ->
                        if (hole != null && RoundRect(hole.rect, CornerRadius(hole.corner)).contains(at)) step.action?.onClick?.invoke()
                    }
                },
        ) {
            val dark = Path().apply {
                fillType = PathFillType.EvenOdd
                addRect(Rect(Offset.Zero, size))
                if (hole != null) addRoundRect(RoundRect(rect, CornerRadius(corner)))
            }
            drawPath(dark, colors.glimScrim)
            if (hole != null) {
                ring(rect, corner, 6.dp.toPx(), colors.accent.copy(alpha = 0.25f))
                ring(rect, corner, 2.dp.toPx(), colors.accent)
            }
        }
        val margin = with(density) { 8.dp.toPx() }
        // The notch stands half its height above the window, so the gap leaves room for it too.
        val space = with(density) { (GlimMetrics.space5 + NOTCH / 2).toPx() }
        Layout(
            content = { StepWindow(step, at, steps.size, words, onBack = { onMove(at - 1) }, onNext = { onMove(at + 1) }, onClose = onClose) },
            modifier = Modifier.graphicsLayer { alpha = fade.value },
        ) { measurables, constraints ->
            val width = min(WINDOW_WIDTH.roundToPx(), constraints.maxWidth - (margin * 2).roundToInt())
            val window = measurables.single().measure(Constraints.fixedWidth(width))
            val place = glimTourPlace(hole?.rect, Size(constraints.maxWidth.toFloat(), constraints.maxHeight.toFloat()), Size(window.width.toFloat(), window.height.toFloat()), space, margin)
            layout(constraints.maxWidth, constraints.maxHeight) { window.place(place.x.roundToInt(), place.y.roundToInt()) }
        }
    }
}

@Composable
private fun StepWindow(step: GlimTourStep, at: Int, count: Int, words: GlimTourText, onBack: () -> Unit, onNext: () -> Unit, onClose: () -> Unit) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    Box(
        Modifier
            .semantics { paneTitle = step.title }
            .glimSurface(colors.stoneSurface, RoundedCornerShape(colors.shape.card.dp), GlimTheme.lighting.modal)
            .pointerInput(Unit) {},
    ) {
        Column(Modifier.padding(start = GlimMetrics.space8, end = GlimMetrics.space8, top = GlimMetrics.space9, bottom = GlimMetrics.space8)) {
            Text(
                step.text,
                style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneTextSub).copy(lineHeight = GlimMetrics.textBody * 1.5f, hyphens = Hyphens.Auto),
            )
            Spacer(Modifier.height(GlimMetrics.space8))
            Row(
                Modifier.clearAndSetSemantics { contentDescription = words.progress(at + 1, count) },
                horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space3),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                repeat(count) { i ->
                    val current = i == at
                    val width by animateDpAsState(if (current) GlimMetrics.space8 else DOT, tween(motion.pageDur, easing = motion.spring), label = "dot")
                    val fill by animateColorAsState(if (current) colors.accent else colors.stoneSurface3, tween(motion.controlDur, easing = motion.ease), label = "dot")
                    Box(Modifier.size(width, DOT).glimSurface(fill, glimOutline(colors.shape.pill)))
                }
            }
            Spacer(Modifier.height(GlimMetrics.space6))
            CompositionLocalProvider(LocalSnugButtons provides true) {
                val skip = @Composable { GlimButton(words.skip, onClose, tone = GlimTone.Subtle) }
                val onward = @Composable {
                    step.action?.let { GlimButton(it.label, it.onClick, tone = GlimTone.Subtle) }
                    GlimButton(words.back, if (at > 0) onBack else null, glyph = GlimGlyphs.back)
                    if (at == count - 1) GlimButton(words.close, onClose, glyph = GlimGlyphs.check, tone = GlimTone.Accent)
                    else GlimButton(words.next, onNext, glyph = GlimGlyphs.forward, tone = GlimTone.Accent)
                }
                if (onPhone()) {
                    GlimButtonRow {
                        if (at < count - 1) skip()
                        onward()
                    }
                } else {
                    FootRow(Modifier.fillMaxWidth()) {
                        // Takes the room that is left, so the other buttons end the line they share with Skip.
                        if (at < count - 1) Box(Modifier.weight(1f)) { skip() }
                        FootRow { onward() }
                    }
                }
            }
        }
        GlimNotch(step.title)
    }
}

/** Buttons that end their line and move to the next one before any is cut. */
@Composable
private fun FootRow(modifier: Modifier = Modifier, content: @Composable FlowRowScope.() -> Unit) = FlowRow(
    modifier,
    horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space4, Alignment.End),
    verticalArrangement = Arrangement.spacedBy(GlimMetrics.space4),
    content = content,
)

private fun DrawScope.ring(hole: Rect, corner: Float, width: Float, color: Color) {
    val band = Path().apply {
        fillType = PathFillType.EvenOdd
        addRoundRect(RoundRect(hole.inflate(width), CornerRadius(corner + width)))
        addRoundRect(RoundRect(hole, CornerRadius(corner)))
    }
    drawPath(band, color)
}

private val WINDOW_WIDTH = 352.dp
private val DOT = 6.dp
private val EASE_OUT = CubicBezierEasing(0f, 0f, 0.58f, 1f)
