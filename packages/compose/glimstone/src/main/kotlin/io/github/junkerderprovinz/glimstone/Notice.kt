package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.Hyphens
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt
import kotlinx.coroutines.launch

/** A notice's state hue: something to know, something that went well, a risk, or something broken. */
enum class GlimNoticeTone { Neutral, Ok, Warn, Fail }

internal fun GlimColors.noticeGround(tone: GlimNoticeTone): Color = when (tone) {
    GlimNoticeTone.Neutral -> statusNeutralBg
    GlimNoticeTone.Ok -> statusOkBgSoft
    GlimNoticeTone.Warn -> statusWarnBgSoft
    GlimNoticeTone.Fail -> statusFailBgSoft
}

/** The curve a leaving toast or notice takes: it starts slow and gets out of the way. */
internal val GlimLeaveEase = CubicBezierEasing(0.4f, 0f, 1f, 1f)

/** Twenty pixel lines, so a notice or a toast of any length ends on a whole pixel. */
internal val GlimFeedbackLine = 20.sp

/**
 * A sentence about the card it stands in, on the quiet wash of its [tone],
 * with one [action] under it at most. With [onDismiss] a cross ends the first
 * line; pressing it folds the notice away and then calls [onDismiss], where
 * the app takes it out. A notice the app removes by itself goes at once.
 */
@Composable
fun GlimNotice(
    text: String,
    modifier: Modifier = Modifier,
    tone: GlimNoticeTone = GlimNoticeTone.Neutral,
    onDismiss: (() -> Unit)? = null,
    dismissLabel: String = "Dismiss notice",
    action: (@Composable () -> Unit)? = null,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val scope = rememberCoroutineScope()
    val fold = remember { Animatable(1f) }
    var leaving by remember { mutableStateOf(false) }
    val dismiss = {
        if (!leaving && onDismiss != null) {
            leaving = true
            if (motion.contentDur == 0) onDismiss()
            else scope.launch {
                fold.animateTo(0f, tween(motion.contentDur, easing = GlimLeaveEase))
                onDismiss()
            }
        }
    }
    Row(
        modifier
            .fold(fold.value)
            .glimSurface(colors.noticeGround(tone), glimOutline(colors.shape.card))
            .padding(horizontal = GlimMetrics.space8, vertical = GlimMetrics.space6),
        horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space4),
        verticalAlignment = Alignment.Top,
    ) {
        Column(Modifier.weight(1f)) {
            Text(text, style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneText).copy(lineHeight = GlimFeedbackLine, hyphens = Hyphens.Auto))
            if (action != null) Box(Modifier.padding(top = GlimMetrics.space6)) { action() }
        }
        if (onDismiss != null) GlimDismiss(dismissLabel, dismiss, box = 24.dp, bleed = GlimMetrics.space1)
    }
}

// Closes the height as it fades, so what stands under the notice moves up instead of jumping.
private fun Modifier.fold(share: Float): Modifier = if (share >= 1f) this else this
    .graphicsLayer { alpha = share }
    .clipToBounds()
    .layout { measurable, constraints ->
        val placeable = measurable.measure(constraints)
        layout(placeable.width, (placeable.height * share).roundToInt()) { placeable.place(0, 0) }
    }

/**
 * The cross of a toast or a notice, centred in a [box] that reaches [bleed]
 * past the 20px line above and below and into the room at either side. Muted at
 * rest, full under the pointer or the focus.
 */
@Composable
internal fun GlimDismiss(label: String, onClick: () -> Unit, box: Dp, bleed: Dp) {
    val colors = GlimTheme.colors
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()
    val focused by interaction.collectIsFocusedAsState()
    Box(
        Modifier
            .bleed(GlimMetrics.space2, bleed)
            .semantics { contentDescription = label }
            .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
            .clickable(interaction, indication = null, role = Role.Button, onClick = onClick)
            .defaultMinSize(box, box)
            .padding(GlimMetrics.space2)
            .alpha(if (hovered || focused) 1f else 0.8f),
        contentAlignment = Alignment.Center,
    ) {
        GlimDismissMark(colors.stoneTextMuted)
    }
}

// A negative margin: the box keeps its size but takes less room.
private fun Modifier.bleed(x: Dp, y: Dp): Modifier = layout { measurable, constraints ->
    val placeable = measurable.measure(constraints)
    val dx = x.roundToPx()
    val dy = y.roundToPx()
    layout(placeable.width - dx * 2, placeable.height - dy * 2) { placeable.place(-dx, -dy) }
}
