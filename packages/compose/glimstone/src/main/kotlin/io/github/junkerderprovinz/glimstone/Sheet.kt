package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animate
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.DialogWindowProvider

/**
 * An action in the foot of a [GlimSheet], as `WindowAction` on the web. The
 * sheet closes after [onClick] unless it returns false, and a null [onClick]
 * disables the action. A [primary] action takes the accent, so put it last.
 * [wayOut] marks an action that already leaves, so no Cancel or Close is
 * added beside it.
 */
class GlimSheetAction(
    val label: String,
    val onClick: (() -> Boolean)?,
    val glyph: GlimGlyphData? = null,
    val primary: Boolean = false,
    val wayOut: Boolean = false,
    val tone: GlimTone? = null,
    val busy: Boolean = false,
)

/** The test tags of the sheet's panel and its grab handle. */
object GlimSheetTags {
    const val PANEL = "glim-sheet-panel"
    const val HANDLE = "glim-sheet-handle"
    const val PICTURE = "glim-sheet-picture"
}

private val HEAD = 20.dp
internal val NOTCH = 22.dp
private val HANDLE_WIDTH = 36.dp
private val HANDLE_HEIGHT = 4.dp

// A drag past this share of the panel, or a fling down, lets the sheet go.
private const val LET_GO = 0.25f
private const val FLING = 1200f

/**
 * A modal card that rises from the foot of the screen, as `Sheet` on a phone:
 * a grab handle to pull it down by, [title] in the heading notch and as its
 * accessible name, [content] in a body that scrolls, and the foot of a window.
 * A foot with anything in it always offers a way out: without a [wayOut]
 * action it gets Cancel when an action is primary and Close otherwise, before
 * the others. Back, the scrim and the handle close it through [onClose]. With
 * motion off it appears in place. A [picture] turns it into a sheet that asks:
 * the picture leads on a band across its top, and [title] stands under it as
 * the question with [sub] as one quieter line, in place of the notch.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun GlimSheet(
    open: Boolean,
    title: String,
    onClose: () -> Unit,
    modifier: Modifier = Modifier,
    actions: List<GlimSheetAction> = emptyList(),
    start: String? = null,
    picture: (@Composable () -> Unit)? = null,
    sub: String? = null,
    cancelLabel: String = "Cancel",
    closeLabel: String = "Close",
    dismissLabel: String = "Dismiss",
    content: @Composable ColumnScope.() -> Unit,
) {
    val motion = GlimTheme.motion
    val duration = motion.sheetDur
    val slide = remember { Animatable(if (open && duration == 0) 0f else 1f) }
    var drag by remember { mutableFloatStateOf(0f) }
    var shown by remember { mutableStateOf(open) }
    LaunchedEffect(open, duration) {
        if (open) {
            shown = true
            drag = 0f
        }
        val target = if (open) 0f else 1f
        if (duration == 0) slide.snapTo(target) else slide.animateTo(target, tween(duration, easing = motion.spring))
        if (!open) shown = false
    }
    if (!shown) return

    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    Dialog(onClose, DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)) {
        // The scrim below is the sheet's own, so the window adds no dim of its own, and the sheet's
        // surface reaches under the navigation bar, so the bar's buttons follow its colour.
        val window = (LocalView.current.parent as? DialogWindowProvider)?.window
        val light = colors.isLight
        SideEffect {
            window?.setDimAmount(0f)
            window?.navigationButtonsFor(light)
        }
        var height by remember { mutableIntStateOf(0) }
        val pull = rememberDraggableState { delta -> drag = (drag + delta).coerceAtLeast(0f) }

        BoxWithConstraints(Modifier.fillMaxSize()) {
            // A screen too short for the picture keeps the question and the foot in view.
            val band = picture?.takeIf { maxHeight >= 480.dp }
            Box(
                Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = 1f - slide.value.coerceIn(0f, 1f) }
                    .background(colors.glimScrim)
                    .pointerInput(onClose) { detectTapGestures { onClose() } }
                    .semantics { contentDescription = dismissLabel; onClick { onClose(); true } },
            )
            Box(
                modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .heightIn(max = maxHeight * 0.85f)
                    .onSizeChanged { height = it.height }
                    .graphicsLayer { translationY = slide.value * height + drag }
                    .testTag(GlimSheetTags.PANEL)
                    .semantics { paneTitle = title }
                    .glimSurface(
                        colors.stoneSurface,
                        RoundedCornerShape(topStart = colors.shape.card.dp, topEnd = colors.shape.card.dp),
                        lighting.modal,
                    )
                    // Takes the presses that land on the panel, so only the scrim closes it.
                    .pointerInput(Unit) {},
            ) {
                Column(Modifier.windowInsetsPadding(WindowInsets.navigationBars.union(WindowInsets.ime))) {
                    Column(
                        if (band != null) {
                            Modifier
                                .testTag(GlimSheetTags.PICTURE)
                                .fillMaxWidth()
                                .heightIn(min = 136.dp)
                                .clip(RoundedCornerShape(topStart = colors.shape.card.dp, topEnd = colors.shape.card.dp))
                                .background(colors.stoneSurface2)
                        } else {
                            Modifier
                        },
                    ) {
                        Box(
                            Modifier
                                .fillMaxWidth()
                                .height(HEAD)
                                .draggable(
                                    pull,
                                    Orientation.Vertical,
                                    onDragStopped = { velocity ->
                                        if (drag > height * LET_GO || velocity > FLING) onClose()
                                        else animate(drag, 0f, animationSpec = tween(motion.controlDur, easing = motion.ease)) { v, _ -> drag = v }
                                    },
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            Box(
                                Modifier
                                    .testTag(GlimSheetTags.HANDLE)
                                    .size(HANDLE_WIDTH, HANDLE_HEIGHT)
                                    .glimSurface(colors.toggleOff, glimOutline(colors.shape.pill)),
                            )
                        }
                        if (band != null) {
                            Box(
                                Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 4.dp, bottom = 16.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Box(Modifier.width(136.dp), contentAlignment = Alignment.Center) { band() }
                            }
                        }
                    }
                    if (picture != null) {
                        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 20.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                title,
                                Modifier.semantics { heading() },
                                style = glimType(GlimMetrics.textStatus, GlimType.TRACKING_STATUS, GlimType.strong, colors.stoneText),
                            )
                            if (!sub.isNullOrEmpty()) {
                                Text(sub, style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, color = colors.stoneTextSub))
                            }
                        }
                    }
                    Column(
                        Modifier
                            .weight(1f, fill = false)
                            .verticalScroll(rememberScrollState())
                            .padding(horizontal = 20.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp),
                        content = content,
                    )
                    val startLine = start?.takeIf { it.isNotEmpty() }
                    val hasStart = startLine != null
                    val way = if (actions.any { it.primary }) cancelLabel else closeLabel
                    val addsWayOut = (actions.isNotEmpty() || hasStart) && actions.none { it.wayOut }
                    if (actions.isNotEmpty() || hasStart) {
                        val startText = @Composable { at: Modifier ->
                            if (startLine != null) Text(startLine, at, style = glimType(GlimMetrics.textMeta, GlimType.TRACKING_META, color = colors.stoneTextMuted))
                        }
                        val buttons = @Composable {
                            if (addsWayOut) GlimButton(way, onClose, glyph = GlimGlyphs.close)
                            for (action in actions) {
                                val run = action.onClick
                                GlimButton(
                                    action.label,
                                    run?.let { { if (it()) onClose() } },
                                    glyph = action.glyph,
                                    tone = action.tone ?: if (action.primary) GlimTone.Accent else GlimTone.Neutral,
                                    busy = action.busy,
                                )
                            }
                        }
                        val foot = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp)
                        if (onPhone()) {
                            Column(foot, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                startText(Modifier)
                                GlimButtonRow { buttons() }
                            }
                        } else {
                            CompositionLocalProvider(LocalSnugButtons provides true) {
                                FlowRow(
                                    foot,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.End),
                                    verticalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    startText(Modifier.weight(1f).align(Alignment.CenterVertically))
                                    buttons()
                                }
                            }
                        }
                    }
                }
                if (picture == null) GlimNotch(title)
            }
        }
    }
}

/** A card's title in its notch, the accent pill that sits across the card's top edge, and its heading for the screen reader. */
@Composable
internal fun GlimNotch(title: String, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    Box(
        modifier
            .offset(x = 20.dp)
            .straddle()
            .heightIn(min = NOTCH)
            .glimSurface(colors.accent, glimOutline(colors.shape.pill), GlimTheme.lighting.notch)
            .clearAndSetSemantics { heading(); contentDescription = title }
            .padding(horizontal = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(
            title.uppercase(),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            style = glimType(GlimMetrics.textMeta, 0.1f, GlimType.medium, colors.accentContrast),
        )
    }
}
