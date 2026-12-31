package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupProperties
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Lets somebody pick the picture of the lock screen, as `SignInSceneChoice` on
 * the web: a field with the name of the chosen one. A press opens its picture,
 * made of the app's own [mark] in the theme's colours, and an arrow to either
 * side picks the one before or after it. It belongs in a [GlimFieldRow] named
 * by `GlimWords.signInScene.label`, with the other settings of the look.
 */
@Composable
fun GlimSignInSceneChoice(value: GlimSignInScene, onChange: (GlimSignInScene) -> Unit, mark: GlimSignInMark, modifier: Modifier = Modifier) {
    val words = GlimTheme.words.signInScene
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val name = LocalGlimFieldName.current ?: words.label
    var open by remember { mutableStateOf(false) }
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val ground by animateColorAsState(
        when {
            open || focused -> if (colors.isLight) colors.accentSoft else colors.fieldFocus
            hovered -> colors.fieldHover
            else -> colors.fieldRest
        },
        tween(motion.contentDur, easing = motion.ease),
        label = "ground",
    )
    val turn by animateFloatAsState(if (open) 180f else 0f, tween(motion.controlDur, easing = motion.ease), label = "turn")
    Box(modifier) {
        Row(
            Modifier
                .glimSurface(ground, glimOutline(colors.shape.control), colors.fieldSink)
                .clickable(source, indication = null, role = Role.DropdownList) { open = true }
                .semantics {
                    contentDescription = name
                    stateDescription = words.of(value)
                }
                .heightIn(min = GlimMetrics.btnH)
                .padding(horizontal = GlimMetrics.space6),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space4),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // Every name takes part, so the field is as wide as the longest and a choice moves nothing.
            Box(Modifier.clearAndSetSemantics {}) {
                for (scene in GlimSignInScene.entries) GlimText(words.of(scene), if (scene == value) Modifier else Modifier.alpha(0f), maxLines = 1)
            }
            GlimGlyph(GlimGlyphs.expand, Modifier.rotate(turn), color = colors.stoneTextSub)
        }
        if (open) {
            val gap = with(LocalDensity.current) { GlimMetrics.space2.roundToPx() }
            val room = with(LocalDensity.current) { LocalWindowInfo.current.containerSize.height.toDp() } - AROUND
            Popup(remember(gap) { UnderField(gap) }, { open = false }, PopupProperties(focusable = true)) {
                ScenePicture(value, onChange, mark, name, (PICK_W * (SKETCH_H / SKETCH_W)).coerceAtMost(maxOf(LEAST_H, room)))
            }
        }
    }
}

@Composable
private fun ScenePicture(scene: GlimSignInScene, onPick: (GlimSignInScene) -> Unit, mark: GlimSignInMark, label: String, height: Dp) {
    val colors = GlimTheme.colors
    val words = GlimTheme.words.signInScene
    val scenes = GlimSignInScene.entries
    val shape = glimOutline(colors.shape.control)
    val sketch by produceState<ImageBitmap?>(null, scene, mark, colors) {
        value = withContext(Dispatchers.Default) {
            val page = GlimSignInPage(!colors.isLight, colors.stoneGround.toArgb())
            glimSignInSketch(scene, mark, page, colors.stoneSurface.toArgb(), colors.stoneText.toArgb(), colors.accent.toArgb(), SKETCH_PX).asImageBitmap()
        }
    }
    Column(
        Modifier
            .semantics { paneTitle = label }
            .glimSurface(colors.surfaceOverlay, glimOutline(colors.shape.card), GlimTheme.lighting.float)
            .padding(GlimMetrics.space6)
            .width(PICK_W),
        verticalArrangement = Arrangement.spacedBy(GlimMetrics.space3),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(Modifier.size(height * (SKETCH_W / SKETCH_H), height).clip(shape).background(colors.stoneGround).border(1.dp, colors.stoneBorder, shape)) {
            sketch?.let { Image(it, null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
        }
        Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
            @Composable
            fun arrow(by: Int) {
                val next = scenes[(scene.ordinal + by + scenes.size) % scenes.size]
                GlimButton(words.of(next), { onPick(next) }, glyph = if (by > 0) GlimGlyphs.forward else GlimGlyphs.back, tone = GlimTone.Subtle, mode = GlimLabelMode.Glyph)
            }
            arrow(-1)
            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(GlimMetrics.space2)) {
                GlimText(words.of(scene), Modifier.semantics { liveRegion = LiveRegionMode.Polite }, step = GlimTextStep.Subline)
                Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space2)) {
                    for (each in scenes) Box(Modifier.size(6.dp).background(if (each == scene) colors.accent else colors.stoneText.copy(alpha = 0.35f), CircleShape))
                }
            }
            arrow(1)
        }
    }
}

private val PICK_W = 224.dp
private val LEAST_H = 96.dp

/** What stands above and below the picture in a low window: the name's row, the paddings and a little air. */
private val AROUND = 112.dp

private const val SKETCH_PX = 640
