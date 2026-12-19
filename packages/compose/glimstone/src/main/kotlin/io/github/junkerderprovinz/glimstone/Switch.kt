package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.min

// The track and the knob of `.glim-toggle-track` in tokens.css.
private val TRACK_WIDTH = 36.dp
private val TRACK_HEIGHT = 20.dp
private val KNOB = 14.dp
private val KNOB_PRESSED = 18.dp
private val INSET = (TRACK_HEIGHT - KNOB) / 2

/** The test tags of the switch's track and knob. */
object GlimSwitchTags {
    const val TRACK = "glim-switch-track"
    const val KNOB = "glim-switch-knob"
}

/**
 * The switch, as `Toggle` in the core, and never a checkbox (rule 23). The knob
 * keeps 3dp of track above, below and at the end it rests on, off, on and while
 * pressed, when it stretches toward the other end. It is white on the light
 * ramp and dark stone on the dark ones, the same in both states. [label] is the
 * accessible name, also where [hideLabel] keeps it off the screen, and a null
 * [onChange] disables the switch.
 */
@Composable
fun GlimSwitch(label: String, value: Boolean, onChange: ((Boolean) -> Unit)?, modifier: Modifier = Modifier, hideLabel: Boolean = false) {
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val interaction = remember { MutableInteractionSource() }
    val pressed by interaction.collectIsPressedAsState()
    val focused by interaction.collectIsFocusedAsState()
    val enabled = onChange != null
    val width by animateDpAsState(if (pressed && enabled) KNOB_PRESSED else KNOB, tween(motion.shapeDur, easing = motion.spring), label = "knob")
    val start by animateDpAsState(if (value) TRACK_WIDTH - width - INSET else INSET, tween(motion.shapeDur, easing = motion.spring), label = "start")
    val track by animateColorAsState(if (value) colors.accent else colors.toggleOff, tween(motion.controlDur, easing = motion.ease), label = "track")
    // On the accent the knob takes the accent's ink, which holds 3:1 where white or stone would not.
    val knob by animateColorAsState(if (value) colors.accentContrast else colors.toggleKnob, tween(motion.controlDur, easing = motion.ease), label = "face")
    // At round the knob stays a circle inside the stadium.
    val knobShape = glimOutline(min(colors.shape.pill, KNOB.value / 2))

    Row(
        modifier
            .toggleable(value, interaction, indication = null, enabled = enabled, role = Role.Switch) { onChange?.invoke(it) }
            .then(if (hideLabel) Modifier.semantics { contentDescription = label } else Modifier),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        if (!hideLabel) {
            Text(label, style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneText).copy(lineHeight = 20.sp))
            Spacer(Modifier.width(8.dp))
        }
        Box(
            Modifier
                .testTag(GlimSwitchTags.TRACK)
                .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
                .alpha(if (enabled) 1f else 0.5f)
                .size(TRACK_WIDTH, TRACK_HEIGHT)
                .glimSurface(track, glimOutline(colors.shape.pill), brush = if (value) lighting.sheenOn else null),
        ) {
            Box(
                Modifier
                    .offset(start, INSET)
                    .testTag(GlimSwitchTags.KNOB)
                    .size(width, KNOB)
                    .glimSurface(knob, knobShape, colors.toggleKnobShadow),
            )
        }
    }
}
