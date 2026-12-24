package io.github.junkerderprovinz.glimstone

import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.hypot
import kotlin.math.roundToInt

/** The two halves of a time a [GlimTimePicker] edits. Points and radii are in parts of the clock face's radius. */
internal enum class ClockFace(val last: Int) {
    Hours(23), Minutes(59);

    /** The numbers written on the face: every hour, or every fifth minute. */
    val marks: IntProgression get() = if (this == Hours) 0..23 else 0..55 step 5

    /** This half of a time in minutes since midnight. */
    fun of(time: Int): Int = if (this == Hours) time / 60 else time % 60

    /** The [time] with this half set to [value]. */
    fun put(time: Int, value: Int): Int = if (this == Hours) value * 60 + time % 60 else time / 60 * 60 + value

    /** The value at a point measured from the centre, y running down. An hour comes from the ring the point is nearer, a minute snaps to its step. */
    fun valueAt(x: Float, y: Float, minuteStep: Int): Int {
        val turn = (atan2(x, -y) * 180 / PI + 360) % 360
        if (this == Minutes) return ((turn / 6 / minuteStep).roundToInt() * minuteStep).let { if (it > last) 0 else it }
        val hour = (turn / 30).roundToInt() % 12
        return if (hypot(x, y) < (OUTER + INNER) / 2) (if (hour == 0) 0 else hour + 12) else (if (hour == 0) 12 else hour)
    }

    /** Where the hand points for a value, in degrees clockwise from the top. */
    fun angleOf(value: Int): Float = if (this == Minutes) value * 6f else value % 12 * 30f

    /** Whether a value stands on the inner ring, as 00 and 13 to 23 do. */
    fun isInner(value: Int): Boolean = this == Hours && (value == 0 || value > 12)

    /** The values this half's wheel carries: every step, and a [value] set between two steps too, so applying an untouched wheel leaves it alone. */
    fun wheel(value: Int, minuteStep: Int): List<Int> =
        ((0..last step if (this == Minutes) minuteStep else 1) + value).distinct().sorted()

    companion object {
        const val OUTER = 0.8f
        const val INNER = 0.52f
    }
}

/** The turn closest to [from] that points where [to] does, so the hand never spins the long way round. */
internal fun nearestTurn(from: Float, to: Float): Float = to + 360 * ((from - to) / 360).roundToInt()

/** The row closest to [from] that shows the value at [index], on a wheel that repeats its [count] values. */
internal fun nearestRow(from: Int, index: Int, count: Int): Int = from + (index - from + count / 2).mod(count) - count / 2

internal fun twoDigits(value: Int): String = value.toString().padStart(2, '0')

/** A time in minutes since midnight as "08:05". */
internal fun clockText(time: Int): String = "${twoDigits(ClockFace.Hours.of(time))}:${twoDigits(ClockFace.Minutes.of(time))}"
