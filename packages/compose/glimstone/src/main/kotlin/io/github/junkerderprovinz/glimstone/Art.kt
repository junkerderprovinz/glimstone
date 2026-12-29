package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.Easing
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import kotlin.math.min
import kotlinx.coroutines.delay

/** The colour a part of a picture takes from the theme. */
enum class ArtPaint { Accent, AccentShade, Stone, StoneShade, Deep, Detail, Cut, Ok, OkShade, Warn, Fail, Current }

/** The motions a part of a picture can carry, as bits. */
object ArtMotion {
    const val POP = 1
    const val IDLE = 2
    const val IDLE_X = 4
    const val TWINKLE = 8
    const val ORBIT = 16
    const val TURN = 32
    const val DRAW = 64
    const val BURST = 128
}

/**
 * A part of a picture. [part] is its place among the picture's children when
 * it arrives from its own depth, [layer] the order it moves in, [beat] how many
 * art durations a glint waits, [clip] the outline it is cut to and [matrix] its
 * own transform as a b c d e f.
 */
sealed class ArtNode(
    val part: Int,
    val layer: Int,
    val motion: Int,
    val beat: Float,
    val clip: String?,
    val matrix: FloatArray?,
)

class ArtShape(
    val path: String,
    val fill: ArtPaint? = null,
    val stroke: ArtPaint? = null,
    val width: Float = 1f,
    val roundCap: Boolean = false,
    val roundJoin: Boolean = false,
    val evenOdd: Boolean = false,
    part: Int = 0,
    layer: Int = 0,
    motion: Int = 0,
    beat: Float = 0f,
    clip: String? = null,
    matrix: FloatArray? = null,
) : ArtNode(part, layer, motion, beat, clip, matrix)

class ArtGroup(
    val children: List<ArtNode>,
    part: Int = 0,
    layer: Int = 0,
    motion: Int = 0,
    beat: Float = 0f,
    clip: String? = null,
    matrix: FloatArray? = null,
) : ArtNode(part, layer, motion, beat, clip, matrix)

/** One of the house pictures: its [viewBox] as x y width height, and whether it tilts in as a [scene]. */
class GlimArtData(val name: String, val viewBox: FloatArray, val scene: Boolean, val nodes: List<ArtNode>)

/**
 * Where a part stands at one moment: moved by [dx] and [dy], then turned by
 * [rotate] degrees and scaled by [scale] about its middle shifted down by
 * [pivotDy], faded to [alpha], its line drawn to [trim] of its length.
 */
data class ArtPose(
    val dx: Float = 0f,
    val dy: Float = 0f,
    val scale: Float = 1f,
    val rotate: Float = 0f,
    val pivotDy: Float = 0f,
    val alpha: Float = 1f,
    val trim: Float = 1f,
) {
    companion object {
        val Rest = ArtPose()
        val Hidden = ArtPose(alpha = 0f)
    }
}

/** How a scene leans at one moment: turned about its two axes and scaled. */
data class ArtScenePose(val rotateX: Float = 0f, val rotateY: Float = 0f, val scale: Float = 1f) {
    companion object {
        val Rest = ArtScenePose()
    }
}

private val ArriveEase = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
private val EaseOut = CubicBezierEasing(0f, 0f, 0.58f, 1f)
private val EaseInOut = CubicBezierEasing(0.42f, 0f, 0.58f, 1f)
private val SwayEase = CubicBezierEasing(0.37f, 0f, 0.63f, 1f)

private fun progress(t: Float, start: Float, length: Float) = ((t - start) / length).coerceIn(0f, 1f)

private fun Easing.between(from: Float, to: Float, u: Float) = from + (to - from) * transform(u)

/** The moment [t] in a loop of [round] that starts at [from], as a share of the round. */
/**
 * How a landed part keeps moving: [rounds] rounds of [round] milliseconds from
 * [from] on, each spending its first [share] on the move and resting for the
 * remainder, then never again.
 */
private class Idle(val from: Float, val round: Float, val rounds: Int, val share: Float) {
    fun at(t: Float) = if (t < from || t >= from + round * rounds) 0f else ((t - from) % round) / round

    fun rest(t: Float): Float {
        if (t < from || at(t) in 0f..share && t < from + round * rounds) return 0f
        val next = from + round * (((t - from) / round).toInt() + 1)
        return if (next >= from + round * rounds) Float.POSITIVE_INFINITY else next - t
    }
}

private fun idleOf(node: ArtNode, motion: GlimMotion, small: Boolean): Idle? {
    val dur = motion.artDur.toFloat()
    val settled = dur * 1.6f + node.layer * motion.artStep
    return when {
        dur == 0f -> null
        node.motion and ArtMotion.IDLE != 0 -> Idle(settled, dur * if (small) 13.5f else 24f, 18, 1 / 3f)
        node.motion and ArtMotion.TWINKLE != 0 -> Idle(settled + node.beat * dur, dur * 12, 36, 0.15f)
        node.motion and ArtMotion.ORBIT != 0 -> Idle(settled, dur * 13.5f, 18, 1 / 3f)
        else -> null
    }
}

/** How long [node] stands still from [t] on: 0 while it moves, infinite once it has moved for the last time. */
internal fun artRest(node: ArtNode, t: Float, motion: GlimMotion, small: Boolean): Float =
    idleOf(node, motion, small)?.rest(t) ?: Float.POSITIVE_INFINITY

/** A value through keyframes at [stops], eased by [ease] between each two. */
private fun keyframes(u: Float, stops: FloatArray, values: FloatArray, ease: (Int) -> Easing): Float {
    for (i in 1 until stops.size) {
        if (u <= stops[i]) return ease(i - 1).between(values[i - 1], values[i], (u - stops[i - 1]) / (stops[i] - stops[i - 1]))
    }
    return values.last()
}

/**
 * Where [node] of a picture with [viewBox] stands [t] milliseconds after the
 * picture appeared, at [motion]. A [small] picture, in a choice tile or an empty
 * state, idles quicker and further. At rest a picture is whole and its burst
 * gone, which is all that motion off shows.
 */
fun artPose(node: ArtNode, viewBox: FloatArray, t: Float, motion: GlimMotion, small: Boolean): ArtPose {
    val has = { bit: Int -> node.motion and bit != 0 }
    val dur = motion.artDur.toFloat()
    if (dur == 0f) return if (has(ArtMotion.BURST)) ArtPose.Hidden else ArtPose.Rest
    val layer = node.layer.toFloat()
    val start = dur * 0.6f + layer * motion.artStep
    val idle = idleOf(node, motion, small)?.at(t) ?: 0f
    var dx = 0f
    var dy = 0f
    var scale = 1f
    var rotate = 0f
    var pivotDy = 0f
    var alpha = 1f
    var trim = 1f

    if (node.part != 0) {
        val u = t / (dur * 2)
        val away = 1 - ArriveEase.transform(u.coerceIn(0f, 1f))
        dx -= layer * motion.artDepth * viewBox[2] * away
        dy += layer * motion.artDepth * 0.7f * viewBox[3] * away
        alpha *= ArriveEase.transform((u / 0.4f).coerceIn(0f, 1f))
    }
    if (has(ArtMotion.POP) && t < start + dur) {
        scale *= motion.spring.between(0.4f, 1f, progress(t, start, dur))
        alpha *= EaseOut.transform(progress(t, start, dur / 3))
    }
    if (has(ArtMotion.IDLE)) {
        val sideways = has(ArtMotion.IDLE_X)
        val reachX = (if (sideways) 15f else if (small) 14f else 8f) * motion.artIdle
        val reachY = (if (sideways) 0f else if (small) -12f else -10f) * motion.artIdle
        dy += keyframes(idle, floatArrayOf(0f, 1 / 6f, 1 / 3f, 1f), floatArrayOf(0f, reachY, 0f, 0f)) { SwayEase }
        dx += keyframes(idle, floatArrayOf(0f, 1 / 12f, 1 / 4f, 1 / 3f, 1f), floatArrayOf(0f, reachX, -reachX, 0f, 0f)) { SwayEase }
    }
    if (has(ArtMotion.TWINKLE)) {
        val swell = 0.6f * motion.artIdle
        val sink = 0.3f * motion.artIdle
        scale *= keyframes(idle, floatArrayOf(0f, 0.05f, 0.1f, 0.15f, 1f), floatArrayOf(1f, 1f + swell, 1f - sink, 1f, 1f)) { EaseInOut }
    }
    if (has(ArtMotion.ORBIT)) {
        pivotDy = 12f * motion.artIdle
        rotate += if (idle < 1 / 3f) 360f * SwayEase.transform(idle * 3) else 0f
    }
    if (has(ArtMotion.TURN) && t < start + dur) {
        rotate += motion.spring.between(motion.artBurst * -150f, 0f, progress(t, start, dur))
    }
    if (has(ArtMotion.DRAW)) {
        trim = motion.ease.transform(progress(t, start, dur))
    }
    if (has(ArtMotion.BURST)) {
        if (t < start || t > start + dur) return ArtPose.Hidden
        val u = progress(t, start, dur)
        alpha *= keyframes(u, floatArrayOf(0f, 0.2f, 1f), floatArrayOf(0f, 1f, 0f)) { EaseOut }
        scale *= EaseOut.between(1f, 1f + motion.artBurst * 0.4f, u)
    }
    if (dx == 0f && dy == 0f && scale == 1f && rotate == 0f && alpha == 1f && trim == 1f) return if (pivotDy == 0f) ArtPose.Rest else ArtPose(pivotDy = pivotDy)
    return ArtPose(dx, dy, scale, rotate, pivotDy, alpha, trim)
}

/** How a scene leans [t] milliseconds after it appeared: tilted back, it settles flat. */
fun artScenePose(t: Float, motion: GlimMotion): ArtScenePose {
    val dur = motion.artDur.toFloat()
    if (dur == 0f || t >= dur * 2.4f) return ArtScenePose.Rest
    val away = 1 - ArriveEase.transform(progress(t, 0f, dur * 2.4f))
    return ArtScenePose(motion.artTilt * away, -1.25f * motion.artTilt * away, 1 - motion.artDepth * 3 * away)
}

/** The theme's colour for each [ArtPaint]. */
internal class ArtPalette(colors: GlimColors, current: Color) {
    private val light = colors.isLight
    private val accent = if (light) colors.accent else oklabMix(colors.accent, colors.accentInk)
    private val stone = if (light) oklabMix(colors.stoneSurface3, colors.stoneText, 0.72f) else colors.stoneSurface3
    private val deep = if (light) oklabMix(colors.stoneGround, colors.stoneText, 0.88f) else colors.stoneGround
    private val stoneShade = oklabMix(stone, deep, if (colors.ramp == GlimRamp.Dark) 0.75f else 0.55f)
    private val values = ArtPaint.entries.associateWith {
        when (it) {
            ArtPaint.Accent -> accent
            ArtPaint.AccentShade ->
                if (light) oklabMix(colors.accent, colors.accentInk, bLightness = 0.8f) else oklabMix(accent, Color.Black, 0.76f)
            ArtPaint.Stone -> stone
            ArtPaint.StoneShade -> stoneShade
            ArtPaint.Deep -> deep
            ArtPaint.Detail -> colors.stoneTextMuted
            ArtPaint.Cut -> colors.stoneText
            ArtPaint.Ok -> colors.statusOkSolid
            ArtPaint.OkShade -> oklabMix(colors.statusOkSolid, Color.Black, 0.78f)
            ArtPaint.Warn -> colors.statusWarnSolid
            ArtPaint.Fail -> colors.statusFailSolid
            ArtPaint.Current -> current
        }
    }

    operator fun get(paint: ArtPaint): Color = values.getValue(paint)
}

/** A part ready to draw: its outline parsed once and the middle it turns about. */
private class Drawn(val node: ArtNode, val path: Path?, val clip: Path?, val matrix: Matrix?, val children: List<Drawn>, val middle: Offset) {
    fun rest(t: Float, motion: GlimMotion, small: Boolean): Float =
        minOf(artRest(node, t, motion, small), children.minOfOrNull { it.rest(t, motion, small) } ?: Float.POSITIVE_INFINITY)
}

private fun parse(d: String) = PathParser().parsePathString(d).toPath()

private fun matrixOf(m: FloatArray) = Matrix().apply {
    values[Matrix.ScaleX] = m[0]
    values[Matrix.SkewY] = m[1]
    values[Matrix.SkewX] = m[2]
    values[Matrix.ScaleY] = m[3]
    values[Matrix.TranslateX] = m[4]
    values[Matrix.TranslateY] = m[5]
}

private fun prepare(node: ArtNode): Pair<Drawn, Rect> = when (node) {
    is ArtShape -> {
        val path = parse(node.path).apply { if (node.evenOdd) fillType = PathFillType.EvenOdd }
        val bounds = path.getBounds()
        Drawn(node, path, node.clip?.let(::parse), node.matrix?.let(::matrixOf), emptyList(), bounds.center) to node.matrix.mapped(bounds)
    }
    is ArtGroup -> {
        val kids = node.children.map(::prepare)
        val bounds = kids.map { it.second }.reduceOrNull { a, b -> a.union(b) } ?: Rect.Zero
        Drawn(node, null, node.clip?.let(::parse), node.matrix?.let(::matrixOf), kids.map { it.first }, bounds.center) to node.matrix.mapped(bounds)
    }
}

private fun Rect.union(o: Rect) = Rect(min(left, o.left), min(top, o.top), maxOf(right, o.right), maxOf(bottom, o.bottom))

private fun FloatArray?.mapped(r: Rect): Rect = if (this == null) r else matrixOf(this).map(r)

private fun DrawScope.drawPart(d: Drawn, box: FloatArray, t: Float, motion: GlimMotion, small: Boolean, palette: ArtPalette, inheritedTrim: Float) {
    val pose = artPose(d.node, box, t, motion, small)
    if (pose.alpha <= 0f) return
    val trim = if (d.node.motion and ArtMotion.DRAW != 0) pose.trim else inheritedTrim
    val pivot = if (d.node.motion and ArtMotion.BURST != 0) Offset(box[0] + box[2] / 2, box[1] + box[3] / 2) else d.middle + Offset(0f, pose.pivotDy)
    withTransform({
        translate(pose.dx, pose.dy)
        d.matrix?.let { transform(it) }
        if (pose.rotate != 0f) rotate(pose.rotate, pivot)
        if (pose.scale != 1f) scale(pose.scale, pose.scale, pivot)
    }) {
        val faded = pose.alpha < 1f
        if (faded) drawIntoCanvas { it.saveLayer(Rect(box[0], box[1], box[0] + box[2], box[1] + box[3]).inflate(box[2]), Paint().apply { alpha = pose.alpha }) }
        val body: DrawScope.() -> Unit = {
            val node = d.node
            if (node is ArtShape && d.path != null) {
                node.fill?.let { drawPath(d.path, palette[it]) }
                node.stroke?.let { paint ->
                    val stroke = Stroke(
                        width = node.width,
                        cap = if (node.roundCap) StrokeCap.Round else StrokeCap.Butt,
                        join = if (node.roundJoin) StrokeJoin.Round else StrokeJoin.Miter,
                    )
                    if (trim >= 1f) drawPath(d.path, palette[paint], style = stroke)
                    else if (trim > 0f) drawPath(trimmed(d.path, trim), palette[paint], style = stroke)
                }
            }
            for (child in d.children) drawPart(child, box, t, motion, small, palette, trim)
        }
        if (d.clip != null) clipPath(d.clip) { body() } else body()
        if (faded) drawIntoCanvas { it.restore() }
    }
}

private fun trimmed(path: Path, share: Float): Path {
    val measure = PathMeasure().apply { setPath(path, false) }
    return Path().also { measure.getSegment(0f, measure.length * share, it, true) }
}

/**
 * One of the house pictures in the theme's colours. Its parts arrive from
 * their own depths, then pop, turn, draw and idle in their layer order, as
 * on the web. A [small] picture, in a choice tile or an empty state, idles
 * quicker and further. Without a [contentDescription] it is decoration.
 */
@Composable
fun GlimArt(
    art: GlimArtData,
    modifier: Modifier = Modifier,
    small: Boolean = false,
    contentDescription: String? = null,
) {
    val motion = GlimTheme.motion
    val colors = GlimTheme.colors
    val current = LocalContentColor.current
    val palette = remember(colors, current) { ArtPalette(colors, current) }
    val drawn = remember(art) { art.nodes.map { prepare(it).first } }
    var t by remember(art) { mutableFloatStateOf(0f) }
    LaunchedEffect(art, motion, small) {
        if (motion.artDur == 0) return@LaunchedEffect
        val end = motion.artDur * 2.4f + 8 * motion.artStep
        val start = withFrameMillis { it }
        while (true) {
            withFrameMillis { t = (it - start).toFloat() }
            if (t < end) continue
            val rest = drawn.minOf { it.rest(t, motion, small) }
            if (rest.isInfinite()) break
            if (rest > 0f) delay(rest.toLong())
        }
    }
    val density = LocalDensity.current.density
    val box = art.viewBox
    val described = if (contentDescription == null) Modifier else Modifier.semantics {
        this.contentDescription = contentDescription
        role = Role.Image
    }
    Canvas(
        modifier
            .aspectRatio(box[2] / box[3])
            .then(described)
            .graphicsLayer {
                if (art.scene) {
                    val lean = artScenePose(t, motion)
                    rotationX = lean.rotateX
                    rotationY = lean.rotateY
                    scaleX = lean.scale
                    scaleY = lean.scale
                    cameraDistance = 960f / 72f * density
                }
            },
    ) {
        val fit = min(size.width / box[2], size.height / box[3])
        withTransform({
            translate((size.width - box[2] * fit) / 2, (size.height - box[3] * fit) / 2)
            scale(fit, fit, Offset.Zero)
            translate(-box[0], -box[1])
        }) {
            for (part in drawn) drawPart(part, box, t, motion, small, palette, 1f)
        }
    }
}
