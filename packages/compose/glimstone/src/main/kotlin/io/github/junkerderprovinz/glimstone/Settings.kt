package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * One page of a settings area: its tile's glyph and its name, which is also the
 * tile's accessible name. A [sub] is a quiet line under the name, such as when
 * the page last ran, and a [badge] in its [badgeTone] says what waits there,
 * such as "Open".
 */
@Immutable
data class GlimSettingsPage(
    val id: String,
    val label: String,
    val glyph: GlimGlyphData,
    val sub: String? = null,
    val badge: String? = null,
    val badgeTone: GlimBadgeTone = GlimBadgeTone.Neutral,
)

/** The test tag of a tile's chevron. */
object GlimSettingsTags {
    const val CHEVRON = "glim-settings-chevron"
}

// "Vertical tiles" with cards: 48px high, 16px inside the ends, 8px apart.
private val TILE_H = 48.dp

/**
 * The pages of a settings area as a column of card tiles, with [info] always
 * last ("The Info tile and the About card"). On a phone, without [selected],
 * the tiles stand alone and each leads on with a chevron. Beside its page the
 * chosen tile takes the accent fill every selection takes and keeps the
 * card's lift. A press hands [onOpen] the page's id.
 */
@Composable
fun GlimSettingsTiles(
    pages: List<GlimSettingsPage>,
    info: GlimSettingsPage,
    onOpen: (String) -> Unit,
    modifier: Modifier = Modifier,
    selected: String? = null,
) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(GlimMetrics.space4)) {
        (pages + info).forEach { page -> SettingsTile(page, chosen = page.id == selected, lone = selected == null) { onOpen(page.id) } }
    }
}

@Composable
private fun SettingsTile(page: GlimSettingsPage, chosen: Boolean, lone: Boolean, onClick: () -> Unit) {
    val colors = GlimTheme.colors
    val lighting = GlimTheme.lighting
    val motion = GlimTheme.motion
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val lit = (hovered || focused) && !chosen
    // Without cards a tile draws no surface of its own, as every card does.
    val flat = GlimTheme.engines.layout == GlimLayout.Flat
    val fade = tween<Color>(motion.controlDur, easing = motion.ease)
    val fill by animateColorAsState(
        when {
            chosen -> if (hovered) colors.accentHover else colors.accent
            lit -> colors.hover
            flat -> Color.Transparent
            else -> colors.stoneSurface
        },
        fade,
        label = "fill",
    )
    val ink by animateColorAsState(if (chosen) colors.accentContrast else if (lit) colors.stoneText else colors.stoneTextSub, fade, label = "ink")
    val mark by animateColorAsState(if (chosen) colors.accentContrast else if (lit) colors.accentInk else colors.stoneTextMuted, fade, label = "mark")
    val shadows = when {
        chosen -> lighting.raised + lighting.accent
        flat -> emptyList()
        else -> lighting.raised
    }
    val pill = glimOutline(colors.shape.pill)
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = TILE_H)
            .glimFocusRing(focused, colors.shape.pill, colors.focusRing)
            .glimSurface(fill, pill, shadows, if (chosen) lighting.sheen else null)
            .then(if (lone) Modifier else Modifier.semantics { selected = chosen })
            .clickable(source, indication = null, role = Role.Button, onClick = onClick)
            .padding(horizontal = GlimMetrics.space8, vertical = if (page.sub != null) GlimMetrics.space4 else 0.dp),
        horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space6),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        GlimGlyph(page.glyph, size = 20.dp, color = mark)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(GlimMetrics.space1)) {
            Text(
                page.label,
                maxLines = if (page.sub != null) 1 else 2,
                overflow = TextOverflow.Ellipsis,
                style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, if (chosen) GlimType.strong else GlimType.medium, ink).copy(lineHeight = 20.sp),
            )
            if (page.sub != null) {
                Text(
                    page.sub,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    style = glimType(GlimMetrics.textSubline, GlimType.TRACKING_SUBLINE, color = if (chosen) colors.accentContrast.copy(alpha = 0.8f) else colors.stoneTextMuted),
                )
            }
        }
        if (page.badge != null) GlimBadge(page.badge, tone = page.badgeTone)
        if (lone) {
            GlimGlyph(
                GlimGlyphs.forward,
                Modifier.testTag(GlimSettingsTags.CHEVRON).graphicsLayer { scaleX = if (rtl) -1f else 1f },
                size = 12.dp,
                color = colors.stoneTextMuted,
            )
        }
    }
}

/**
 * The link at the top of a settings page on a phone, back to the tiles. It
 * carries the area's name, such as "Settings", and keeps 16dp under itself so
 * the badge of a first card has room to rise above the card's edge.
 */
@Composable
fun GlimSettingsBack(label: String, onBack: () -> Unit, modifier: Modifier = Modifier) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val source = remember { MutableInteractionSource() }
    val hovered by source.collectIsHoveredAsState()
    val focused by source.collectIsFocusedAsState()
    val fade = tween<Color>(motion.controlDur, easing = motion.ease)
    val ground by animateColorAsState(if (hovered) colors.hover else Color.Transparent, fade, label = "ground")
    val ink by animateColorAsState(if (hovered) colors.stoneText else colors.stoneTextSub, fade, label = "ink")
    Box(modifier.padding(bottom = GlimMetrics.space8)) {
        Row(
            Modifier
                // The glyph's own room hangs into the margin, so the arrow lines up with the page's edge.
                .offset(x = -GlimMetrics.space3)
                .height(GlimMetrics.btnH)
                .glimFocusRing(focused, colors.shape.control, colors.focusRing)
                .glimSurface(ground, glimOutline(colors.shape.control))
                .clickable(source, indication = null, role = Role.Button, onClick = onBack)
                .padding(start = GlimMetrics.space3, end = GlimMetrics.space5),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space2),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlimGlyph(GlimGlyphs.back, Modifier.graphicsLayer { scaleX = if (rtl) -1f else 1f }, size = 14.dp, color = ink)
            Text(label, style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, GlimType.medium, ink).copy(lineHeight = 20.sp))
        }
    }
}
