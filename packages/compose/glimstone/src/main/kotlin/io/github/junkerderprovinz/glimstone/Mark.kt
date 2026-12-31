package io.github.junkerderprovinz.glimstone

import android.content.Context
import android.graphics.RectF
import androidx.compose.foundation.Canvas
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.constrainWidth
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import com.caverock.androidsvg.SVG

/**
 * A brand's mark and the colours of its tile: [tile] is what the tile fills
 * with when it lights, the same on both themes, and [ink] the mark and name
 * on it. A mark whose layers do not survive one ink has a [litDrawing] of
 * its own for the lit tile.
 */
@Immutable
data class GlimBrandMark(val name: String, val tile: Color, val ink: Color, val litDrawing: Boolean = false, private val folder: String = "storage-marks") {
    /** The mark's SVG as it ships, its colours still to be worked out by [markPaint]. */
    fun drawing(context: Context, lit: Boolean): String =
        context.assets.open("glimstone/$folder/$name${if (lit && litDrawing) "-lit" else ""}.svg").bufferedReader().use { it.readText() }
}

private fun hex(c: Color) = "#%06X".format(c.toArgb() and 0xFFFFFF)

/** Each call of [fn] in [text] replaced by [map] of its arguments, split at its own commas. */
private fun calls(text: String, fn: String, map: (List<String>) -> String): String {
    val out = StringBuilder()
    var from = 0
    while (true) {
        val at = text.indexOf("$fn(", from)
        if (at < 0) return out.append(text, from, text.length).toString()
        out.append(text, from, at)
        val args = mutableListOf<String>()
        var depth = 0
        var i = at + fn.length
        var start = i + 1
        while (true) {
            when (text[i]) {
                '(' -> depth++
                ')' -> if (--depth == 0) break
                ',' -> if (depth == 1) {
                    args += text.substring(start, i).trim()
                    start = i + 1
                }
            }
            i++
        }
        args += text.substring(start, i).trim()
        out.append(map(args))
        from = i + 1
    }
}

/**
 * The mark's colours as the web's stylesheet works them out: at rest each part
 * keeps its own, the dark one on a [dark] theme, and on a [lit] tile the parts
 * take the tile's ink and the cut-outs the tile's colour. A renderer reads
 * neither CSS variables nor light-dark, so they are settled here.
 */
internal fun markPaint(svg: String, dark: Boolean, lit: GlimBrandMark?): String {
    val settled = calls(svg, "var") { args ->
        when {
            lit != null && args[0] == "--mark-ink" -> hex(lit.ink)
            lit != null && args[0] == "--mark-cut" -> hex(lit.tile)
            else -> args.getOrElse(1) { "" }
        }
    }
    return calls(settled, "light-dark") { if (dark) it[1] else it[0] }
}

/**
 * The largest size of [ratio] that fits the space offered, as an image with
 * object-fit contain. Without a limit on either side it is as tall as an icon,
 * since each drawing has a scale of its own. A row that asks for its children's
 * intrinsic size offers such a space.
 */
private fun Modifier.fitRatio(ratio: Float) = layout { measurable, constraints ->
    val byWidth = constraints.hasBoundedWidth && (!constraints.hasBoundedHeight || constraints.maxWidth / ratio <= constraints.maxHeight)
    val tallest = if (constraints.hasBoundedHeight) constraints.maxHeight else 24.dp.roundToPx()
    val width = if (byWidth) constraints.maxWidth else (tallest * ratio).roundToInt()
    val height = if (byWidth) (constraints.maxWidth / ratio).roundToInt() else tallest
    val placeable = measurable.measure(Constraints.fixed(width, height))
    layout(constraints.constrainWidth(width), constraints.constrainHeight(height)) {
        placeable.place((constraints.constrainWidth(width) - width) / 2, (constraints.constrainHeight(height) - height) / 2)
    }
}

/**
 * A brand's [mark], in its own colours at rest and in the tile's ink when the
 * tile it stands on is [lit]. It keeps its proportions inside the size it is
 * given. Without a [contentDescription] it is decoration, since the tile names
 * the provider beside it.
 */
@Composable
fun GlimMark(mark: GlimBrandMark, modifier: Modifier = Modifier, lit: Boolean = false, contentDescription: String? = null) {
    val context = LocalContext.current
    val dark = !GlimTheme.colors.isLight
    val svg = remember(mark, lit, dark) { SVG.getFromString(markPaint(mark.drawing(context, lit), dark, if (lit) mark else null)) }
    val box = svg.documentViewBox
    val described = if (contentDescription == null) Modifier else Modifier.semantics {
        this.contentDescription = contentDescription
        role = Role.Image
    }
    Canvas(modifier.fitRatio(box.width() / box.height()).then(described)) {
        drawIntoCanvas { svg.renderToCanvas(it.nativeCanvas, RectF(0f, 0f, size.width, size.height)) }
    }
}
