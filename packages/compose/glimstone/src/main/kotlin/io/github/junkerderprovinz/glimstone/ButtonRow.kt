package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp

/** Whether the window is a phone's, where sheets dock and button rows fill their width. */
@Composable
internal fun onPhone(): Boolean = with(LocalDensity.current) { LocalWindowInfo.current.containerSize.width.toDp() } < 600.dp

// A question that grew its button would move the others under the finger about to confirm it.
internal val LocalSteadyButtons = staticCompositionLocalOf { false }

/**
 * The buttons under a card's content or at a window's foot, the main one last.
 * On a phone they fill the row: two whose words fit side by side share a line,
 * in equal halves where they can, and the one left over, always the last,
 * takes a line whole. In a wider window, and in a row with a button that shows
 * its glyph alone, they keep their own width and stand at the end. Under a
 * card's content leave [GlimMetrics.space8] above the row.
 */
@Composable
fun GlimButtonRow(modifier: Modifier = Modifier, buttons: @Composable () -> Unit) {
    val phone = onPhone()
    CompositionLocalProvider(LocalSnugButtons provides true, LocalSteadyButtons provides phone) {
        Layout(buttons, modifier.fillMaxWidth()) { items, constraints ->
            val gap = GlimMetrics.space4.roundToPx()
            val room = constraints.maxWidth
            val widths = items.map { it.maxIntrinsicWidth(Constraints.Infinity).coerceAtMost(room) }
            // Words never stand narrower than the smallest width stage, so what does is a glyph alone.
            val worded = widths.all { it >= GlimMetrics.btnWXs.roundToPx() }
            val lines = if (phone && worded) pairs(widths, room, gap) else flow(widths, room, gap)
            val next = items.iterator()
            val placed = lines.map { line -> line.map { next.next().measure(Constraints.fixedWidth(it)) } }
            val heights = placed.map { line -> line.maxOf { it.height } }
            layout(room, heights.sum() + gap * (lines.size - 1).coerceAtLeast(0)) {
                var y = 0
                placed.forEachIndexed { i, line ->
                    var x = room - line.sumOf { it.width } - gap * (line.size - 1)
                    for (button in line) {
                        button.placeRelative(x, y + (heights[i] - button.height) / 2)
                        x += button.width + gap
                    }
                    y += heights[i] + gap
                }
            }
        }
    }
}

// The widths of each line, no more than two to a line and the last of an odd number alone.
private fun pairs(widths: List<Int>, room: Int, gap: Int): List<List<Int>> = buildList {
    var i = 0
    while (i < widths.size) {
        val second = widths.getOrNull(i + 1)
        val secondIsLeftOver = widths.size % 2 == 1 && i + 2 == widths.size
        if (second != null && !secondIsLeftOver && widths[i] + gap + second <= room) {
            val first = ((room - gap) / 2).coerceIn(widths[i], room - gap - second)
            add(listOf(first, room - gap - first))
            i += 2
        } else {
            add(listOf(room))
            i++
        }
    }
}

private fun flow(widths: List<Int>, room: Int, gap: Int): List<List<Int>> = widths.fold(emptyList<List<Int>>()) { lines, width ->
    val line = lines.lastOrNull()
    if (line != null && line.sum() + gap * line.size + width <= room) lines.dropLast(1).plusElement(line + width)
    else lines.plusElement(listOf(width))
}
