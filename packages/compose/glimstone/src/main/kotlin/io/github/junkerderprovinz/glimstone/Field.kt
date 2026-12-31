package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationVector1D
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.InputTransformation
import androidx.compose.foundation.text.input.KeyboardActionHandler
import androidx.compose.foundation.text.input.OutputTransformation
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * A line of text, as `TextField` on the web: borderless and filled, sunk into
 * its ground, on the field's steps under the pointer and with the keys. It holds
 * its text in [state], and [label] is its accessible name. [mono] sets a path
 * or a token in monospace, and [area] makes it a few lines that grow with the
 * text from three to ten.
 * [error] says why the value cannot stand, as a line under the field that
 * opens and closes softly; the field shakes once as it appears.
 */
@Composable
fun GlimTextField(
    state: TextFieldState,
    label: String,
    modifier: Modifier = Modifier,
    placeholder: String? = null,
    error: String? = null,
    enabled: Boolean = true,
    mono: Boolean = false,
    area: Boolean = false,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    onKeyboardAction: KeyboardActionHandler? = null,
    inputTransformation: InputTransformation? = null,
    outputTransformation: OutputTransformation? = null,
) = Column(modifier) {
    FieldBox(state, label, placeholder, error, enabled, mono, area, keyboardOptions, onKeyboardAction, inputTransformation, outputTransformation)
    FieldErrorLine(error)
}

/**
 * The box of [GlimTextField] without the line under it, for a field that holds
 * more than its text: [frame] sets the text beside the rest, and [active]
 * keeps the box lit while a part of the rest has the keys.
 */
@Composable
internal fun FieldBox(
    state: TextFieldState,
    label: String,
    placeholder: String? = null,
    error: String? = null,
    enabled: Boolean = true,
    mono: Boolean = false,
    area: Boolean = false,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    onKeyboardAction: KeyboardActionHandler? = null,
    inputTransformation: InputTransformation? = null,
    outputTransformation: OutputTransformation? = null,
    interaction: MutableInteractionSource = remember { MutableInteractionSource() },
    active: Boolean = false,
    frame: @Composable (text: @Composable () -> Unit) -> Unit = { it() },
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val hovered by interaction.collectIsHoveredAsState()
    val focused by interaction.collectIsFocusedAsState()
    val ground by animateColorAsState(
        when {
            // accentSoft carries an item's own hue, which an app may set on the accent's colours alone.
            focused || active -> if (colors.isLight) colors.accentSoft else colors.fieldFocus
            hovered && enabled -> colors.fieldHover
            else -> colors.fieldRest
        },
        tween(motion.contentDur, easing = motion.ease),
        label = "ground",
    )
    val shake = remember { Animatable(0f) }
    LaunchedEffect(error) {
        if (error != null) shake.shake(motion)
    }
    val style = if (mono) {
        glimType(GlimMetrics.textSubline, 0f, color = colors.stoneText).copy(fontFamily = FontFamily.Monospace, lineHeight = 20.sp)
    } else {
        glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneText).copy(lineHeight = 20.sp)
    }
    val shape = glimOutline(colors.shape.control)

    BasicTextField(
        state = state,
        modifier = Modifier
            .fillMaxWidth()
            .graphicsLayer { translationX = shake.value.dp.toPx() }
            .alpha(if (enabled) 1f else 0.5f)
            .glimSurface(ground, shape, colors.fieldSink)
            .then(if (area) Modifier else Modifier.heightIn(min = GlimMetrics.btnH))
            .semantics {
                contentDescription = label
                if (error != null) error(error)
            },
        enabled = enabled,
        textStyle = style,
        inputTransformation = inputTransformation,
        keyboardOptions = keyboardOptions,
        onKeyboardAction = onKeyboardAction,
        lineLimits = if (area) TextFieldLineLimits.MultiLine(3, 10) else TextFieldLineLimits.SingleLine,
        interactionSource = interaction,
        cursorBrush = SolidColor(colors.accentInk),
        outputTransformation = outputTransformation,
        decorator = { inner ->
            frame {
                Box(
                    Modifier.padding(horizontal = GlimMetrics.space6, vertical = if (area) GlimMetrics.space4 else 0.dp),
                    contentAlignment = if (area) Alignment.TopStart else Alignment.CenterStart,
                ) {
                    if (state.text.isEmpty() && placeholder != null) Text(placeholder, style = style.copy(color = colors.fieldPlaceholder), maxLines = if (area) 3 else 1)
                    inner()
                }
            }
        },
    )
}

/** Why a field's value cannot stand, as a line under it that opens and closes softly. */
@Composable
internal fun FieldErrorLine(error: String?, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    // The line keeps its last words while it closes, so they leave with it.
    var shown by remember { mutableStateOf(error) }
    if (error != null) shown = error
    val wipe = tween<Float>(motion.wipeDur, easing = motion.ease)
    AnimatedVisibility(
        visible = error != null,
        modifier = modifier,
        enter = expandVertically(tween(motion.wipeDur, easing = motion.ease)) + fadeIn(wipe),
        exit = shrinkVertically(tween(motion.wipeDur, easing = motion.ease)) + fadeOut(wipe),
    ) {
        Row(
            Modifier.padding(top = GlimMetrics.space2),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space3),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlimStatusMark(GlimStatusKind.Fail, size = 14.dp, color = colors.statusFailText)
            Text(shown.orEmpty(), style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = colors.statusFailText))
        }
    }
}

private val SHAKE = CubicBezierEasing(0.36f, 0.07f, 0.19f, 0.97f)

/** Runs through the places in dp of something that refuses, and ends where it began. */
internal suspend fun Animatable<Float, AnimationVector1D>.shake(motion: GlimMotion) {
    if (motion == GlimMotion.Off) return
    animateTo(0f, keyframes {
        durationMillis = motion.shakeDur
        -4f at motion.shakeDur / 5 using SHAKE
        4f at motion.shakeDur * 2 / 5 using SHAKE
        -2f at motion.shakeDur * 3 / 5 using SHAKE
        2f at motion.shakeDur * 4 / 5 using SHAKE
    })
}
