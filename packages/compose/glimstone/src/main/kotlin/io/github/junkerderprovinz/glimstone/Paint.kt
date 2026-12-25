package io.github.junkerderprovinz.glimstone

import android.graphics.BlurMaskFilter
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.addOutline
import androidx.compose.ui.graphics.asAndroidPath
import androidx.compose.ui.graphics.drawscope.ContentDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.InputMode
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.DrawModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.platform.LocalInputModeManager
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlin.math.hypot

/**
 * One layer of a CSS box-shadow, in dp: cast outside the shape, or inside it
 * with [inset], which is how the light engine draws a lit top edge. [blur] is
 * the CSS blur radius, twice the Gaussian's sigma.
 */
@Immutable
data class GlimShadow(
    val color: Color,
    val dx: Float = 0f,
    val dy: Float = 0f,
    val blur: Float = 0f,
    val spread: Float = 0f,
    val inset: Boolean = false,
)

/** The outline of a surface or a control with corners of [radius] dp. */
fun glimOutline(radius: Float): Shape = RoundedCornerShape(radius.dp)

private fun DrawScope.outline(shape: Shape, size: Size): Path =
    Path().apply { addOutline(shape.createOutline(size, layoutDirection, this@outline)) }

private fun DrawScope.blurred(path: Path, shadow: GlimShadow) = drawIntoCanvas { canvas ->
    val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
        color = shadow.color.toArgb()
        val sigma = shadow.blur.dp.toPx() / 2
        // Skia turns a blur radius into sigma as 0.57735 r + 0.5.
        if (sigma > 0.5f) maskFilter = BlurMaskFilter((sigma - 0.5f) / 0.57735f, BlurMaskFilter.Blur.NORMAL)
    }
    canvas.nativeCanvas.drawPath(path.asAndroidPath(), paint)
}

/**
 * Paints a surface the way the stylesheet paints one: its shadows outside the
 * shape and never under it, the fill, [brush] over the fill as a
 * background-image over a background-color, and the inset layers inside.
 */
fun Modifier.glimSurface(
    color: Color,
    shape: Shape,
    shadows: List<GlimShadow> = emptyList(),
    brush: Brush? = null,
): Modifier = drawBehind {
    val outline = outline(shape, size)
    fun reach(s: GlimShadow) = (hypot(s.dx, s.dy) + abs(s.spread) + s.blur * 2 + 1).dp.toPx()

    val outer = shadows.filterNot { it.inset }
    if (outer.isNotEmpty()) {
        // The browser clips a shadow away under its box, which shows through a
        // translucent fill such as a tile's.
        clipPath(outline, ClipOp.Difference) {
            for (s in outer) {
                val spread = s.spread.dp.toPx()
                val cast = Size(size.width + spread * 2, size.height + spread * 2)
                if (cast.width <= 0 || cast.height <= 0) continue
                translate(s.dx.dp.toPx() - spread, s.dy.dp.toPx() - spread) { blurred(outline(shape, cast), s) }
            }
        }
    }

    drawPath(outline, color)
    if (brush != null) drawPath(outline, brush)

    val inner = shadows.filter { it.inset }
    if (inner.isNotEmpty()) {
        clipPath(outline) {
            for (s in inner) {
                val spread = s.spread.dp.toPx()
                val lit = Path().apply { addRect(Rect(Offset.Zero, size).inflate(reach(s))) }
                val hole = Size(size.width - spread * 2, size.height - spread * 2)
                val ring = if (hole.width > 0 && hole.height > 0) {
                    val cut = outline(shape, hole).apply { translate(Offset(s.dx.dp.toPx() + spread, s.dy.dp.toPx() + spread)) }
                    Path.combine(PathOperation.Difference, lit, cut)
                } else lit
                blurred(ring, s)
            }
        }
    }
}

/**
 * The focus ring: [width] of [color] standing [gap] off the outline, as
 * `outline-offset` draws it. The corner follows the shape out by the offset,
 * and a square corner stays square. It shows only while the keys are in use,
 * as `:focus-visible` does.
 */
fun Modifier.glimFocusRing(
    visible: Boolean,
    radius: Float,
    color: Color,
    width: Dp = GlimFocusRingWidth,
    gap: Dp = 2.dp,
): Modifier = if (!visible) this else this then FocusRingElement(radius, color, width, gap)

private data class FocusRingElement(val radius: Float, val color: Color, val width: Dp, val gap: Dp) :
    ModifierNodeElement<FocusRingNode>() {
    override fun create() = FocusRingNode(radius, color, width, gap)

    override fun update(node: FocusRingNode) {
        node.radius = radius
        node.color = color
        node.width = width
        node.gap = gap
    }
}

private class FocusRingNode(var radius: Float, var color: Color, var width: Dp, var gap: Dp) :
    Modifier.Node(), DrawModifierNode, CompositionLocalConsumerModifierNode {
    override fun ContentDrawScope.draw() {
        drawContent()
        // A window hands focus to its first control when a finger opens it, and that is no reason for a ring.
        if (currentValueOf(LocalInputModeManager).inputMode != InputMode.Keyboard) return
        val out = gap.toPx() + width.toPx() / 2
        val ring = glimOutline(if (radius > 0) radius + out.toDp().value else 0f)
        translate(-out, -out) {
            drawPath(outline(ring, Size(size.width + out * 2, size.height + out * 2)), color, style = Stroke(width.toPx()))
        }
    }
}
