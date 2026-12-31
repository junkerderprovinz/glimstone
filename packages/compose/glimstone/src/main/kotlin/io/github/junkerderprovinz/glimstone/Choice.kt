package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsHoveredAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em

/** How much of the accent a lit choice tile takes into its surface. */
private const val CHOICE_WASH = 0.14f
private val ChoiceArtWidth = 72.dp
private val ChoiceChip = 48.dp

/** The surface a disabled tile or chip sinks to, a shade of whatever lies under it. */
private fun GlimColors.sunk() = if (isLight) Color.Black.copy(alpha = 0.05f) else Color.White.copy(alpha = 0.06f)

/**
 * A choice tile: one of a few large ways forward, such as a first start's
 * "Only this computer" and "Connect to my server". Under the pointer, the
 * keys or a finger its surface takes a wash of the accent, so the way about
 * to be taken is plain before it is taken; a [selected] tile keeps that wash,
 * since the house shows a choice by its surface alone, with no edge, ring or
 * tick. A [glyph] sits on a chip that fills with the accent as the tile
 * lights; an [art] picture takes the chip's place and rises a little instead.
 * A [stacked] tile puts the picture over its words, for a [GlimChoiceGrid].
 * Without [onClick] the tile is disabled.
 */
@Composable
fun GlimChoice(
    title: String,
    onClick: (() -> Unit)?,
    modifier: Modifier = Modifier,
    sub: String? = null,
    glyph: GlimGlyphData? = null,
    art: GlimArtData? = null,
    stacked: Boolean = false,
    selected: Boolean? = null,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val interaction = remember { MutableInteractionSource() }
    val hovered by interaction.collectIsHoveredAsState()
    val focused by interaction.collectIsFocusedAsState()
    val pressed by interaction.collectIsPressedAsState()
    val enabled = onClick != null
    val lit = enabled && (hovered || focused || pressed || selected == true)
    val ease = tween<Color>(motion.controlDur, easing = motion.ease)
    val ground by animateColorAsState(
        when {
            !enabled -> colors.sunk()
            lit -> oklabMix(colors.accent, colors.stoneSurface2, CHOICE_WASH)
            else -> colors.stoneSurface2
        },
        ease,
        label = "ground",
    )
    val ink = if (enabled) colors.stoneText else colors.stoneText.copy(alpha = 0.38f)
    val shape = glimOutline(colors.shape.control)
    val act = if (selected == null) {
        Modifier.clickable(interaction, indication = null, enabled = enabled, role = Role.Button) { onClick?.invoke() }
    } else {
        Modifier.selectable(selected, interaction, indication = null, enabled = enabled, role = Role.RadioButton) { onClick?.invoke() }
    }

    val picture = @Composable {
        when {
            art != null -> {
                val rise by animateDpAsState(if (lit) (-2).dp else 0.dp, tween(motion.controlDur, easing = motion.ease), label = "rise")
                GlimArt(
                    art,
                    Modifier
                        // A fixed height too, so a grid's row measures the picture and not the cell.
                        .size(ChoiceArtWidth, ChoiceArtWidth * art.viewBox[3] / art.viewBox[2])
                        .offset(y = rise)
                        .alpha(if (enabled) 1f else 0.45f),
                    small = true,
                )
            }
            glyph != null -> {
                val chip by animateColorAsState(
                    when {
                        !enabled -> colors.sunk()
                        lit -> colors.accent
                        else -> colors.stoneSurface
                    },
                    ease,
                    label = "chip",
                )
                val mark by animateColorAsState(
                    when {
                        !enabled -> ink
                        lit -> colors.accentContrast
                        else -> colors.accentGlyph
                    },
                    ease,
                    label = "mark",
                )
                Box(Modifier.size(ChoiceChip).background(chip, shape), contentAlignment = Alignment.Center) {
                    GlimGlyph(glyph, size = 24.dp, color = mark)
                }
            }
        }
    }
    val words = @Composable {
        Column {
            Text(title, style = glimType(GlimMetrics.textTitle, GlimType.TRACKING_TITLE, GlimType.strong, ink).copy(lineHeight = 1.375.em))
            if (sub != null) {
                Text(
                    sub,
                    Modifier.padding(top = GlimMetrics.space1),
                    style = glimType(
                        GlimMetrics.textSubline,
                        GlimType.TRACKING_SUBLINE,
                        color = if (enabled) colors.stoneTextSub else ink,
                    ).copy(lineHeight = 1.375.em),
                )
            }
        }
    }
    val tile = modifier
        .fillMaxWidth()
        .background(ground, shape)
        .then(act)
        .padding(GlimMetrics.space8)
    if (stacked) {
        Column(tile, verticalArrangement = Arrangement.spacedBy(GlimMetrics.space8)) {
            picture()
            words()
        }
    } else {
        Row(tile, horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space7), verticalAlignment = Alignment.CenterVertically) {
            picture()
            Box(Modifier.weight(1f)) { words() }
        }
    }
}

/**
 * Stacked choice tiles side by side, as many to a line as fit at [minWidth]
 * or more, sharing the line evenly and each as tall as the tallest of its line.
 */
@Composable
fun GlimChoiceGrid(
    modifier: Modifier = Modifier,
    minWidth: Dp = 144.dp,
    gap: Dp = GlimMetrics.space6,
    content: @Composable () -> Unit,
) = ChoiceColumns({ width -> ((width + gap) / (minWidth + gap)).toInt() }, modifier, gap, content)

/** [GlimChoiceGrid] with the tiles to a line worked out from its width by [fit]. */
@Composable
internal fun ChoiceColumns(fit: (Dp) -> Int, modifier: Modifier = Modifier, gap: Dp = GlimMetrics.space6, content: @Composable () -> Unit) {
    Layout(content, modifier) { items, constraints ->
        val gapPx = gap.roundToPx()
        val width = constraints.maxWidth
        val columns = fit(width.toDp()).coerceIn(1, items.size.coerceAtLeast(1))
        val cell = (width - gapPx * (columns - 1)) / columns
        val rows = items.chunked(columns)
        val heights = rows.map { row -> row.maxOf { it.maxIntrinsicHeight(cell) } }
        val placed = rows.mapIndexed { i, row -> row.map { it.measure(Constraints.fixed(cell, heights[i])) } }
        val total = heights.sum() + gapPx * (rows.size - 1).coerceAtLeast(0)
        layout(width, total) {
            var y = 0
            placed.forEachIndexed { i, row ->
                row.forEachIndexed { j, p -> p.place(j * (cell + gapPx), y) }
                y += heights[i] + gapPx
            }
        }
    }
}
