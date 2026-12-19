package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay

/** How long a ring or a placeholder row waits before it shows, so a quick answer never flashes a loader. */
const val GLIM_BUSY_DELAY = 400

private val EaseInOut = CubicBezierEasing(0.42f, 0f, 0.58f, 1f)

// The waiting group of tokens.css, which the generated engines leave out.
internal val GlimMotion.spinDur: Int
    get() = when (this) {
        GlimMotion.Off -> 0
        GlimMotion.Subtle -> 2400
        GlimMotion.Wild -> 1500
        GlimMotion.Storm -> 900
    }

internal val GlimMotion.skeletonDur: Int
    get() = when (this) {
        GlimMotion.Off -> 0
        GlimMotion.Subtle -> 2800
        GlimMotion.Wild -> 1600
        GlimMotion.Storm -> 1000
    }

internal val GlimMotion.skeletonGlow: Float
    get() = when (this) {
        GlimMotion.Off -> 0f
        GlimMotion.Subtle -> 0.6f
        GlimMotion.Wild, GlimMotion.Storm -> 1f
    }

/** Whether the sheen crosses the fill: only while the work runs, never once it waits, ends or fails. */
internal fun progressRuns(value: Float?, paused: Boolean, failed: Boolean): Boolean =
    value != null && value < 1f && !paused && !failed

internal fun GlimColors.progressFill(paused: Boolean, failed: Boolean): Color = when {
    failed -> statusFailSolid
    paused -> statusNeutralSolid
    else -> accent
}

/**
 * Work that moves toward its end, such as a copy, with [value] from 0 to 1.
 * Without a value the bar runs indeterminate: a light crosses the track, or
 * stripes stand still when motion is off. [paused] takes the waiting tone,
 * [failed] the fault colour, and [valueText] is read out in place of the
 * percentage.
 */
@Composable
fun GlimProgressBar(
    value: Float?,
    label: String,
    modifier: Modifier = Modifier,
    paused: Boolean = false,
    failed: Boolean = false,
    valueText: String? = null,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val v = value?.coerceIn(0f, 1f)
    val fill = colors.progressFill(paused, failed)
    val width by animateFloatAsState(v ?: 0f, tween(motion.controlDur, easing = LinearEasing), label = "width")
    val moving = motion != GlimMotion.Off
    val sheen = if (moving && progressRuns(v, paused, failed)) sweep(motion.progressSheenDur, -1f, 1f) else null
    val light = if (moving && v == null) sweep(motion.indeterminateDur, -0.35f, 1f) else null
    val stripe = with(LocalDensity.current) { 8.dp.toPx() } * 0.7071f

    Box(
        modifier
            .fillMaxWidth()
            .height(9.6.dp)
            .semantics {
                contentDescription = label
                progressBarRangeInfo = if (v == null) ProgressBarRangeInfo.Indeterminate else ProgressBarRangeInfo(v, 0f..1f)
                if (valueText != null) stateDescription = valueText
            }
            .clip(pill(colors))
            .drawBehind {
                drawRect(colors.stoneSurface3)
                val round = CornerRadius(minOf(colors.shape.pill.dp.toPx(), size.height / 2))
                when {
                    light != null -> drawRoundRect(fill, Offset(size.width * light.value, 0f), Size(size.width * 0.35f, size.height), round)
                    v == null -> drawRect(
                        Brush.linearGradient(
                            0f to fill, 0.5f to fill, 0.5f to Color.Transparent, 1f to Color.Transparent,
                            start = Offset.Zero,
                            end = Offset(-stripe, -stripe),
                            tileMode = TileMode.Repeated,
                        ),
                        alpha = 0.5f,
                    )
                    else -> {
                        val reach = size.width * width
                        drawRoundRect(fill, size = Size(reach, size.height), cornerRadius = round)
                        if (sheen != null) clipRect(right = reach) { glint(sheen.value * reach, reach, Color.White.copy(alpha = 0.45f)) }
                    }
                }
            },
    )
}

/** How big a [GlimBusyRing] is: small fits a button's glyph slot, large a card that waits. */
enum class GlimBusyRingSize(val diameter: Dp) { Small(14.dp), Medium(22.dp), Large(32.dp) }

/**
 * The ring that turns while the app works on something: two flat arcs turning
 * against each other. It shows after [delayMillis]. With a [label] it is a
 * status that says what is loading; without one its surroundings speak.
 */
@Composable
fun GlimBusyRing(
    modifier: Modifier = Modifier,
    size: GlimBusyRingSize = GlimBusyRingSize.Medium,
    label: String? = null,
    delayMillis: Int = GLIM_BUSY_DELAY,
    color: Color = GlimTheme.colors.accentInk,
) {
    val motion = GlimTheme.motion
    val shown = waited(delayMillis)
    val turn = if (shown && motion != GlimMotion.Off) sweep(motion.spinDur, 0f, 360f, LinearEasing) else null
    val named = if (label != null && shown) Modifier.semantics {
        contentDescription = label
        liveRegion = LiveRegionMode.Polite
    } else Modifier
    Canvas(modifier.size(size.diameter).then(named)) {
        if (!shown) return@Canvas
        val angle = turn?.value ?: 0f
        val th = this.size.minDimension / 10f
        arc(color, th, inset = 0f, start = angle)
        // Standing still, the inner arc stays turned off the outer one, so the two never read as one broken circle.
        arc(color, th, inset = th * 2.6f, start = -144f - angle)
    }
}

private fun DrawScope.arc(color: Color, th: Float, inset: Float, start: Float) {
    val box = size.minDimension - inset * 2
    drawArc(
        color,
        startAngle = start - 90f,
        sweepAngle = 155f,
        useCenter = false,
        topLeft = Offset(inset + th / 2, inset + th / 2),
        size = Size(box - th, box - th),
        style = Stroke(th, cap = StrokeCap.Round),
    )
}

/**
 * A placeholder that holds a list row's place while the list loads, so nothing
 * jumps when the rows arrive. Give each row its [index] in the column, so the
 * names take three lengths in turn. [tile], [badge], [value] and [actions]
 * match what the real rows carry. It shows after [delayMillis] and is hidden
 * from assistive technology: the list around it says what is loading.
 */
@Composable
fun GlimSkeletonRow(
    modifier: Modifier = Modifier,
    tile: Boolean = true,
    badge: Boolean = true,
    value: Boolean = false,
    actions: Int = 0,
    index: Int = 0,
    delayMillis: Int = GLIM_BUSY_DELAY,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val shown = waited(delayMillis)
    val glow = Color.White.copy(alpha = (if (colors.isLight) 0.9f else 0.1f) * motion.skeletonGlow)
    val band = if (shown && motion != GlimMotion.Off) sweep(motion.skeletonDur, 0f, 1f) else null
    val screen = LocalWindowInfo.current.containerSize.width.toFloat()
    val block = @Composable { m: Modifier, shape: Shape -> Block(m, shape, colors.stoneSurface2, glow, band, screen) }

    BoxWithConstraints(modifier.fillMaxWidth().heightIn(min = 41.6.dp).alpha(if (shown) 1f else 0f), contentAlignment = Alignment.CenterStart) {
        val inner = maxWidth - GlimMetrics.space4 * 2
        Row(
            Modifier.fillMaxWidth().padding(horizontal = GlimMetrics.space4),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space5),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // The glyph's 16px inside the tile's place.
            if (tile) Box(Modifier.size(28.dp).padding(GlimMetrics.space3)) { block(Modifier.size(16.dp), RoundedCornerShape(3.dp)) }
            block(Modifier.width(inner * NAME_LENGTHS[index.mod(NAME_LENGTHS.size)]).height(11.dp), RoundedCornerShape(3.dp))
            if (badge) {
                Spacer(Modifier.weight(1f))
                block(Modifier.width(56.dp).height(20.dp), pill(colors))
            }
            if (value) {
                Spacer(Modifier.weight(1f))
                block(Modifier.width(44.dp).height(11.dp), RoundedCornerShape(3.dp))
            }
            if (actions > 0) Spacer(Modifier.width(GlimMetrics.btnH * actions + GlimMetrics.space1 * (actions - 1)))
        }
    }
}

private val NAME_LENGTHS = floatArrayOf(0.22f, 0.16f, 0.26f)

// One band of light crosses every block at once, since it is fixed to the window rather than to the block.
@Composable
private fun Block(modifier: Modifier, shape: Shape, ground: Color, glow: Color, band: State<Float>?, screen: Float) {
    var left by remember { mutableFloatStateOf(0f) }
    Box(
        modifier
            .onGloballyPositioned { left = it.positionInRoot().x }
            .clip(shape)
            .drawBehind {
                drawRect(ground)
                if (band != null) {
                    val wide = 384.dp.toPx()
                    glint(-wide + band.value * (screen + wide) - left, wide, glow)
                }
            },
    )
}

// A soft band of light [wide] across, its left edge at [from].
private fun DrawScope.glint(from: Float, wide: Float, light: Color) {
    drawRect(
        Brush.horizontalGradient(0.2f to Color.Transparent, 0.5f to light, 0.8f to Color.Transparent, startX = from, endX = from + wide),
        Offset(from, 0f),
        Size(wide, size.height),
    )
}

@Composable
private fun sweep(duration: Int, from: Float, to: Float, easing: Easing = EaseInOut): State<Float> =
    rememberInfiniteTransition(label = "sweep").animateFloat(
        from,
        to,
        infiniteRepeatable(tween(duration, easing = easing), RepeatMode.Restart),
        label = "sweep",
    )

@Composable
private fun waited(delayMillis: Int): Boolean {
    var shown by remember { mutableStateOf(delayMillis <= 0) }
    LaunchedEffect(delayMillis) {
        delay(delayMillis.toLong())
        shown = true
    }
    return shown
}

private fun pill(colors: GlimColors) = glimOutline(colors.shape.pill)
