package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// Whether the row around a tile is reached, so its glyph tile lights as the web's :hover does.
internal val LocalGlimTileLit = compositionLocalOf { false }

// The size of .glim-tile and --list-tile-w in tokens.css.
internal val GLIM_TILE = 28.dp

internal fun GlimColors.glyphTile(quiet: Boolean, ground: Boolean, active: Boolean): Pair<Color, Color> =
    if (active) accent to accentContrast
    else (if (ground) stoneSurface3 else Color.Transparent) to (if (quiet) stoneTextSub else accentGlyph)

/**
 * A small holder for a glyph at the start of a row or beside a name. It fills
 * with the accent while the row around it is reached, or while [active]. A
 * [quiet] tile takes the accent off the glyph, such as for a file among
 * folders, and a [ground] sets it on the third surface. It is a picture: the
 * words beside it name the row.
 */
@Composable
fun GlimGlyphTile(
    glyph: GlimGlyphData,
    modifier: Modifier = Modifier,
    quiet: Boolean = false,
    ground: Boolean = false,
    active: Boolean = LocalGlimTileLit.current,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val (fill, ink) = colors.glyphTile(quiet, ground, active)
    val fade = tween<Color>(motion.controlDur, easing = motion.ease)
    val shownFill by animateColorAsState(fill, fade, label = "fill")
    val shownInk by animateColorAsState(ink, fade, label = "ink")
    Box(modifier.size(GLIM_TILE).glimSurface(shownFill, glimOutline(colors.shape.control)), contentAlignment = Alignment.Center) {
        GlimGlyph(glyph, size = 16.dp, color = shownInk)
    }
}

/**
 * An app's own icon in a tile's place, such as an installed app in a list of
 * what is backed up. The icon keeps its colours and is cut to the tile's
 * corners. It is a picture: the words beside it name the row.
 */
@Composable
fun GlimAppTile(icon: Painter, modifier: Modifier = Modifier, size: Dp = GLIM_TILE) {
    Image(icon, null, modifier.size(size).clip(glimOutline(GlimTheme.colors.shape.control)), contentScale = ContentScale.Crop)
}
