package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.IntrinsicMeasurable
import androidx.compose.ui.layout.IntrinsicMeasureScope
import androidx.compose.ui.layout.LayoutModifier
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.zIndex
import kotlinx.coroutines.delay

/** Which question an armed [GlimConfirmButton] asks. */
enum class GlimConfirmVerb { Delete, Remove, Overwrite, Wipe }

/** How long an armed button waits for its second press, as `CONFIRM_ARMED_MS` in the core. */
const val GLIM_CONFIRM_ARMED_MS = 4000L

// Asked by a row how wide it stands, the button answers with its width at rest, so the question wraps in its place.
private data class KeepsWidth(val width: Int) : LayoutModifier {
    override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
        val placeable = measurable.measure(constraints)
        return layout(placeable.width, placeable.height) { placeable.place(0, 0) }
    }

    override fun IntrinsicMeasureScope.minIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = width

    override fun IntrinsicMeasureScope.maxIntrinsicWidth(measurable: IntrinsicMeasurable, height: Int) = width
}

/**
 * A button for an action that cannot be undone, as `ConfirmButton` on the
 * web. It rests like the buttons around it; the first press turns its words
 * into the question in the danger hue and the second calls [onConfirm]. It falls back
 * by itself after four seconds, on Escape and when the keys move on, so a
 * stray press never deletes anything. At rest it is as wide as its own words,
 * it grows only to ask, a short question leaves it its size, and a bar drains across it while it waits.
 * [question] replaces the [verb]'s, and [tone] is the accent only for the main
 * button of a window.
 */
@Composable
fun GlimConfirmButton(
    label: String,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    glyph: GlimGlyphData? = null,
    verb: GlimConfirmVerb = GlimConfirmVerb.Delete,
    question: String? = null,
    mode: GlimLabelMode = GlimLabelMode.TextGlyph,
    enabled: Boolean = true,
    busy: Boolean = false,
    tone: GlimTone = GlimTone.Neutral,
    size: GlimButtonSize = GlimButtonSize.Normal,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val words = GlimTheme.words.confirm
    val asked = question ?: when (verb) {
        GlimConfirmVerb.Delete -> words.delete
        GlimConfirmVerb.Remove -> words.remove
        GlimConfirmVerb.Overwrite -> words.overwrite
        GlimConfirmVerb.Wipe -> words.wipe
    }
    var armed by remember { mutableStateOf(false) }
    var focused by remember { mutableStateOf(false) }
    var resting by remember { mutableStateOf(IntSize.Zero) }
    val drain = remember { Animatable(1f) }
    val view = LocalView.current
    val room = LocalAskRoom.current?.takeIf { it.view === view }
    if (armed && room != null) {
        DisposableEffect(room) {
            room.asking = true
            onDispose { room.asking = false }
        }
    }
    LaunchedEffect(armed) {
        if (!armed) return@LaunchedEffect
        drain.snapTo(1f)
        if (motion != GlimMotion.Off) drain.animateTo(0f, tween(GLIM_CONFIRM_ARMED_MS.toInt(), easing = LinearEasing))
        else delay(GLIM_CONFIRM_ARMED_MS)
        armed = false
    }
    LaunchedEffect(enabled) { if (!enabled) armed = false }

    val hasGlyph = glyph != null || busy
    val drainInk = if (colors.isLight) oklabMix(colors.statusFailSolid, Color.Black, 0.78f) else oklabMix(colors.statusFailSolid, Color.White, 0.7f)
    val shape = glimOutline(colors.shape.pill)
    GlimButtonBody(
        label = if (armed) asked else label,
        onClick = if (enabled) {
            {
                if (armed) {
                    armed = false
                    onConfirm()
                } else {
                    armed = true
                }
            }
        } else {
            null
        },
        modifier = modifier
            .then(
                when {
                    !armed -> Modifier
                    room != null -> Modifier.zIndex(1f).then(LiesOverRow(resting, room))
                    LocalSteadyButtons.current -> KeepsWidth(resting.width)
                    else -> Modifier
                },
            )
            .onSizeChanged { if (!armed) resting = it }
            .then(if (armed) with(LocalDensity.current) { Modifier.sizeIn(resting.width.toDp(), resting.height.toDp()) } else Modifier)
            .onFocusChanged {
                if (focused && !it.hasFocus) armed = false
                focused = it.hasFocus
            }
            .onPreviewKeyEvent {
                val escape = armed && it.key == Key.Escape && it.type == KeyEventType.KeyDown
                if (escape) armed = false
                escape
            },
        glyph = glyph,
        // The surface tones tint their glyph under the pointer, which would vanish into the red.
        tone = if (armed) GlimTone.Accent else tone,
        mode = mode,
        busy = busy,
        paint = if (armed) colors.statusFailSolid to colors.stoneSurface else null,
        // Reactive words open inside a box that was always their size, so there it keeps its own floor.
        stage = if (mode == GlimLabelMode.Reactive || (mode == GlimLabelMode.Glyph && hasGlyph)) null else GlimMetrics.btnWXs,
        state = if (armed) words.armed else null,
        keepLabel = armed,
        cover = if (armed && motion != GlimMotion.Off) {
            Modifier.drawBehind {
                val area = this.size
                val width = area.width * drain.value
                val left = if (layoutDirection == LayoutDirection.Rtl) area.width - width else 0f
                val outline = Path().apply {
                    when (val o = shape.createOutline(area, layoutDirection, this@drawBehind)) {
                        is Outline.Rounded -> addRoundRect(o.roundRect)
                        is Outline.Rectangle -> addRect(o.rect)
                        is Outline.Generic -> addPath(o.path)
                    }
                }
                clipPath(outline) { drawRect(drainInk, Offset(left, 0f), Size(width, area.height)) }
            }
        } else {
            Modifier
        },
        size = size,
    )
}
