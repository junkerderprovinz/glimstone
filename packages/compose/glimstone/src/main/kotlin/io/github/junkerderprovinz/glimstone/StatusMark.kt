package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** The three states a toast or a field's error line can report. */
internal enum class GlimStatusKind { Ok, Warn, Fail }

internal fun GlimColors.statusSolid(kind: GlimStatusKind): Color = when (kind) {
    GlimStatusKind.Ok -> statusOkSolid
    GlimStatusKind.Warn -> statusWarnSolid
    GlimStatusKind.Fail -> statusFailSolid
}

/**
 * The filled state marks of TOAST_MARKS in the core, drawn on a 16 unit box.
 * The web paints the tick and the bang in the surface colour; here they are
 * cut out, so the mark reads on any ground.
 */
@Composable
internal fun GlimStatusMark(
    kind: GlimStatusKind,
    modifier: Modifier = Modifier,
    size: Dp = 16.dp,
    color: Color = GlimTheme.colors.statusSolid(kind),
) {
    Canvas(modifier.size(size).graphicsLayer(compositingStrategy = CompositingStrategy.Offscreen)) {
        scale(this.size.width / 16f, pivot = Offset.Zero) {
            when (kind) {
                GlimStatusKind.Ok -> {
                    drawCircle(color, 6.4f, Offset(8f, 8f))
                    bar(4.5f, 8.4f, 3.5f, 1.5f, 45f, Offset(6.25f, 9.15f))
                    bar(5.815f, 7.25f, 6.27f, 1.5f, -50.2f, Offset(8.95f, 8f))
                }
                GlimStatusKind.Warn -> {
                    drawPath(Path().apply { moveTo(8f, 2.2f); lineTo(14.5f, 13.6f); lineTo(1.5f, 13.6f); close() }, color)
                    bar(7.3f, 6.6f, 1.4f, 3f)
                    drawCircle(Color.Black, 0.85f, Offset(8f, 11.9f), blendMode = BlendMode.Clear)
                }
                GlimStatusKind.Fail -> {
                    drawCircle(color, 6.4f, Offset(8f, 8f))
                    bar(7.3f, 4.6f, 1.4f, 4f)
                    drawCircle(Color.Black, 0.85f, Offset(8f, 10.9f), blendMode = BlendMode.Clear)
                }
            }
        }
    }
}

/** The small cross that dismisses a toast or a notice, MARKS.dismiss in the core. */
@Composable
internal fun GlimDismissMark(color: Color, modifier: Modifier = Modifier, size: Dp = 14.dp) {
    Canvas(modifier.size(size)) {
        scale(this.size.width / 16f, pivot = Offset.Zero) {
            for (turn in listOf(45f, -45f)) {
                rotate(turn, Offset(8f, 8f)) { drawRoundRect(color, Offset(6.8f, 2.5f), Size(2.4f, 11f), CornerRadius(0.6f)) }
            }
        }
    }
}

// A rounded bar cut out of what is drawn under it.
private fun DrawScope.bar(x: Float, y: Float, w: Float, h: Float, turn: Float = 0f, pivot: Offset = Offset.Zero) {
    rotate(turn, pivot) {
        drawRoundRect(Color.Black, Offset(x, y), Size(w, h), CornerRadius(h / 2f), blendMode = BlendMode.Clear)
    }
}
