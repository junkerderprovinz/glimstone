package io.github.junkerderprovinz.glimstone

import android.view.View
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.LayoutModifier
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import kotlin.math.roundToInt

/** The row an asking button may lie over, and whether one does. A window opened from the row has a [view] of its own, and its buttons lie elsewhere. */
internal class AskRoom(val view: View) {
    var asking by mutableStateOf(false)
    lateinit var row: LayoutCoordinates

    val here = Modifier.onPlaced { row = it }
}

internal val LocalAskRoom = staticCompositionLocalOf<AskRoom?> { null }

@Composable
internal fun rememberAskRoom(): AskRoom {
    val view = LocalView.current
    return remember(view) { AskRoom(view) }
}

/**
 * A row of the app's own with a [GlimConfirmButton] in it, for a layout that
 * moves its buttons when they grow. The question lies over the row and the
 * button keeps its place, so a second press on the same spot confirms.
 * [content] hears whether a button asks, so it can hide what the question would
 * cover by half, such as a badge, and leave its room free. [GlimListRow] does
 * this for its own `end`.
 */
@Composable
fun GlimAskRow(modifier: Modifier = Modifier, content: @Composable (asking: Boolean) -> Unit) {
    val room = rememberAskRoom()
    CompositionLocalProvider(LocalAskRoom provides room) {
        Box(modifier.then(room.here), propagateMinConstraints = true) { content(room.asking) }
    }
}

/** Takes the [resting] size in the layout and lets the question reach from there toward the start of the row, and no further than its edges. */
internal data class LiesOverRow(val resting: IntSize, val room: AskRoom) : LayoutModifier {
    override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
        val width = room.row.size.width
        val question = measurable.measure(Constraints(maxWidth = width))
        return layout(resting.width, resting.height) {
            val left = coordinates?.let { room.row.localPositionOf(it, Offset.Zero).x.roundToInt() } ?: 0
            val x = if (layoutDirection == LayoutDirection.Rtl) left else left + resting.width - question.width
            question.place(x.coerceIn(0, width - question.width) - left, (resting.height - question.height) / 2)
        }
    }
}
