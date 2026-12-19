package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.RectangleShape
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

/** One tab of [GlimTabs] or [GlimBottomNav]. Its label is its accessible name. */
@Immutable
data class GlimTab(val id: String, val label: String, val glyph: GlimGlyphData? = null, val enabled: Boolean = true)

/** The test tags of the accent thumbs under the chosen tab. */
object GlimTabTags {
    const val THUMB = "glim-tabs-thumb"
    const val NAV_THUMB = "glim-bottom-nav-thumb"
}

private val WELL_INSET = 4.dp
private val NAV_HEIGHT = 64.dp
private val NAV_PILL_WIDTH = 56.dp
private val NAV_PILL_HEIGHT = 28.dp
private val NAV_PILL_TOP = 8.dp

/**
 * Tabs in a well, as `Selector` draws its well on the web: equal segments on
 * stone-surface3, and one accent thumb that glides under the chosen one. The
 * arrows choose the next enabled tab, wrapping at the ends and mirrored right
 * to left, and Home and End choose the first and the last.
 */
@Composable
fun GlimTabs(tabs: List<GlimTab>, selected: String, onSelect: (String) -> Unit, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val density = LocalDensity.current
    val sources = remember(tabs.size) { List(tabs.size) { MutableInteractionSource() } }
    val focus = remember(tabs.size) { List(tabs.size) { FocusRequester() } }
    val hovered = sources.map { it.collectIsHoveredAsState().value }
    val index = tabs.indexOfFirst { it.id == selected }
    val at by animateFloatAsState(index.toFloat(), tween(motion.pageDur, easing = motion.spring), label = "thumb")
    var inner by remember { mutableIntStateOf(0) }
    val gap = with(density) { WELL_INSET.toPx() }
    val segment = if (tabs.isEmpty()) 0f else (inner - gap * (tabs.size - 1)) / tabs.size

    Box(
        modifier
            .glimSurface(colors.stoneSurface3, glimOutline(colors.shape.pill))
            .padding(WELL_INSET)
            .onSizeChanged { inner = it.width },
    ) {
        if (index >= 0 && segment > 0f) {
            Box(
                Modifier
                    .offset { IntOffset(((segment + gap) * at).roundToInt(), 0) }
                    .testTag(GlimTabTags.THUMB)
                    .size(with(density) { segment.toDp() }, GlimMetrics.btnH)
                    .glimSurface(
                        color = if (hovered[index] && tabs[index].enabled) colors.accentHover else colors.accent,
                        shape = glimOutline(colors.shape.pill),
                        shadows = lighting.accent,
                        brush = lighting.sheen,
                    ),
            )
        }
        Row(
            Modifier.fillMaxWidth().selectableGroup().tabKeys(tabs, selected, focus, onSelect),
            horizontalArrangement = Arrangement.spacedBy(WELL_INSET),
        ) {
            tabs.forEachIndexed { i, tab ->
                val chosen = i == index
                val focused by sources[i].collectIsFocusedAsState()
                val lit = hovered[i] && !chosen && tab.enabled
                val ink by animateColorAsState(tabInk(colors, tab.enabled, chosen, lit, colors.accentContrast), tween(motion.controlDur, easing = motion.ease), label = "ink")
                val ground by animateColorAsState(if (lit) colors.hover else Color.Transparent, tween(motion.controlDur, easing = motion.ease), label = "ground")
                Row(
                    Modifier
                        .weight(1f)
                        .height(GlimMetrics.btnH)
                        .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
                        .glimSurface(ground, glimOutline(colors.shape.pill))
                        .focusRequester(focus[i])
                        .selectable(chosen, sources[i], indication = null, enabled = tab.enabled, role = Role.Tab) { onSelect(tab.id) }
                        .padding(horizontal = 12.dp),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (tab.glyph != null) {
                        GlimGlyph(tab.glyph, size = 14.dp, color = ink)
                        Spacer(Modifier.width(GlimMetrics.btnGap))
                    }
                    Text(
                        tab.label,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, if (chosen) GlimType.strong else GlimType.medium, ink),
                    )
                }
            }
        }
    }
}

/**
 * The bar of a phone app's main places, at the foot of the screen: a glyph
 * over each label, and an accent pill that glides to the chosen place. Every
 * tab needs a glyph. The bar keeps clear of the system's navigation bar and
 * takes the same keys as [GlimTabs].
 */
@Composable
fun GlimBottomNav(tabs: List<GlimTab>, selected: String, onSelect: (String) -> Unit, modifier: Modifier = Modifier) {
    require(tabs.all { it.glyph != null }) { "Every tab of a GlimBottomNav needs a glyph" }
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val density = LocalDensity.current
    val sources = remember(tabs.size) { List(tabs.size) { MutableInteractionSource() } }
    val focus = remember(tabs.size) { List(tabs.size) { FocusRequester() } }
    val hovered = sources.map { it.collectIsHoveredAsState().value }
    val index = tabs.indexOfFirst { it.id == selected }
    val at by animateFloatAsState(index.toFloat(), tween(motion.pageDur, easing = motion.spring), label = "pill")
    var width by remember { mutableIntStateOf(0) }
    val slot = if (tabs.isEmpty()) 0f else width.toFloat() / tabs.size
    val pill = with(density) { NAV_PILL_WIDTH.toPx() }

    Box(
        modifier
            .fillMaxWidth()
            .glimSurface(colors.stoneSurface, RectangleShape, lighting.raised)
            .windowInsetsPadding(WindowInsets.navigationBars)
            .height(NAV_HEIGHT)
            .onSizeChanged { width = it.width },
    ) {
        if (index >= 0 && slot > 0f) {
            Box(
                Modifier
                    .offset { IntOffset((slot * at + (slot - pill) / 2).roundToInt(), NAV_PILL_TOP.roundToPx()) }
                    .testTag(GlimTabTags.NAV_THUMB)
                    .size(NAV_PILL_WIDTH, NAV_PILL_HEIGHT)
                    .glimSurface(
                        color = if (hovered[index] && tabs[index].enabled) colors.accentHover else colors.accent,
                        shape = glimOutline(colors.shape.pill),
                        shadows = lighting.accent,
                        brush = lighting.sheen,
                    ),
            )
        }
        Row(Modifier.fillMaxWidth().selectableGroup().tabKeys(tabs, selected, focus, onSelect)) {
            tabs.forEachIndexed { i, tab ->
                val chosen = i == index
                val focused by sources[i].collectIsFocusedAsState()
                val lit = hovered[i] && !chosen && tab.enabled
                val ink by animateColorAsState(tabInk(colors, tab.enabled, chosen, lit, colors.accentContrast), tween(motion.controlDur, easing = motion.ease), label = "ink")
                val word by animateColorAsState(tabInk(colors, tab.enabled, chosen, lit, colors.accentInk), tween(motion.controlDur, easing = motion.ease), label = "word")
                val ground by animateColorAsState(if (lit) colors.hover else Color.Transparent, tween(motion.controlDur, easing = motion.ease), label = "ground")
                Column(
                    Modifier
                        .weight(1f)
                        .height(NAV_HEIGHT)
                        .focusRequester(focus[i])
                        .selectable(chosen, sources[i], indication = null, enabled = tab.enabled, role = Role.Tab) { onSelect(tab.id) }
                        .padding(top = NAV_PILL_TOP),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Box(
                        Modifier
                            .size(NAV_PILL_WIDTH, NAV_PILL_HEIGHT)
                            .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
                            .glimSurface(ground, glimOutline(colors.shape.pill)),
                        contentAlignment = Alignment.Center,
                    ) {
                        GlimGlyph(tab.glyph!!, size = 20.dp, color = ink)
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        tab.label,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        style = glimType(GlimMetrics.textMeta, GlimType.TRACKING_META, if (chosen) GlimType.strong else GlimType.medium, word).copy(lineHeight = 16.sp),
                    )
                }
            }
        }
    }
}

// The disabled ink is the stylesheet's color-mix of the text at 38%.
private fun tabInk(c: GlimColors, enabled: Boolean, chosen: Boolean, lit: Boolean, chosenInk: Color): Color = when {
    !enabled -> c.stoneText.copy(alpha = 0.38f)
    chosen -> chosenInk
    lit -> c.stoneText
    else -> c.stoneTextSub
}

// Moving with the keys chooses at once and carries the focus along, as the
// web's tablist does; a disabled tab is stepped over.
@Composable
private fun Modifier.tabKeys(tabs: List<GlimTab>, selected: String, focus: List<FocusRequester>, onSelect: (String) -> Unit): Modifier {
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    return onPreviewKeyEvent { e ->
        val open = tabs.indices.filter { tabs[it].enabled }
        if (e.type != KeyEventType.KeyDown || open.isEmpty()) return@onPreviewKeyEvent false
        val here = open.indexOf(tabs.indexOfFirst { it.id == selected })
        val step = when (e.key) {
            Key.DirectionRight -> if (rtl) here - 1 else here + 1
            Key.DirectionLeft -> if (rtl) here + 1 else here - 1
            Key.MoveHome -> 0
            Key.MoveEnd -> open.lastIndex
            else -> return@onPreviewKeyEvent false
        }
        val next = open[step.mod(open.size)]
        onSelect(tabs[next].id)
        focus[next].requestFocus()
        true
    }
}
