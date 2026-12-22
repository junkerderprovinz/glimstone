package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.size
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.addPathNodes
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// The arrows that point along the reading direction, so they turn round right to left.
private val DIRECTIONAL = setOf("IconBack", "IconForward")

/**
 * One glyph of the assortment: its name in glyphs.json, its box and its
 * drawing, and its line drawing where it has one. A brand mark has none and
 * stays filled in both styles.
 */
@Immutable
class GlimGlyphData(
    val name: String,
    val viewBox: String,
    private val body: String,
    private val line: String? = null,
) {
    val hasLine: Boolean get() = line != null

    /** The drawing in [style], in black for a tint to colour. */
    fun vector(style: GlimGlyphStyle): ImageVector {
        val lined = style == GlimGlyphStyle.Line && line != null
        val (x, y, w, h) = (if (lined) GLIM_LINE_VIEW_BOX else viewBox).split(" ").map(String::toFloat)
        val builder = ImageVector.Builder(name, w.dp, h.dp, w, h, autoMirror = name in DIRECTIONAL).addGroup(translationX = -x, translationY = -y)
        // Each part is its kind, the scale and offset of its group if it has one, then the path.
        for (part in (if (lined) line else body).split('|')) {
            val semi = part.indexOf(';')
            val group = part.substring(1, semi).takeIf(String::isNotEmpty)?.split(" ")?.map(String::toFloat)
            if (group != null) builder.addGroup(scaleX = group[0], scaleY = group[1], translationX = group[2], translationY = group[3])
            val nodes = addPathNodes(part.substring(semi + 1))
            when (part[0]) {
                'S' -> builder.addPath(
                    nodes,
                    stroke = SolidColor(Color.Black),
                    strokeLineWidth = 1.75f,
                    strokeLineCap = StrokeCap.Round,
                    strokeLineJoin = StrokeJoin.Round,
                )
                'E' -> builder.addPath(nodes, fill = SolidColor(Color.Black), pathFillType = PathFillType.EvenOdd)
                else -> builder.addPath(nodes, fill = SolidColor(Color.Black))
            }
            if (group != null) builder.clearGroup()
        }
        return builder.clearGroup().build()
    }
}

/**
 * Draws a glyph in the ambient content colour, as an Icon does, in the style
 * the glyph engine asks for. It is decoration: the control it sits in carries
 * the name.
 */
@Composable
fun GlimGlyph(glyph: GlimGlyphData, modifier: Modifier = Modifier, size: Dp = 16.dp, color: Color = LocalContentColor.current) {
    val style = GlimTheme.engines.glyphs
    val vector = remember(glyph, style) { glyph.vector(style) }
    Image(rememberVectorPainter(vector), contentDescription = null, modifier = modifier.size(size), colorFilter = ColorFilter.tint(color))
}

/**
 * The (i) that opens an explanation: a ring, a dot and a bar in the muted text
 * colour, or in [color] on a filled ground such as a card's notch. It keeps
 * this outline in every glyph style. The control around it opens the text.
 */
@Composable
fun GlimInfoIcon(modifier: Modifier = Modifier, size: Dp = 15.dp, color: Color = GlimTheme.colors.stoneTextMuted) {
    Canvas(modifier.size(size)) {
        val unit = this.size.minDimension / 16f
        val line = 1.3f * unit
        drawCircle(color, radius = 7f * unit, style = Stroke(line))
        drawCircle(color, radius = 0.9f * unit, center = Offset(8f * unit, 4.6f * unit))
        drawLine(color, Offset(8f * unit, 7f * unit), Offset(8f * unit, 11.4f * unit), line, StrokeCap.Round)
    }
}
