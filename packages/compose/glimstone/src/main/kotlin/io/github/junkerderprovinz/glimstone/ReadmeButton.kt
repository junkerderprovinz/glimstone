package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.ceil

private val WIDTH = 160.dp
private val HEIGHT = 48.dp
private val GAP = 13.dp

private val LocalReadmeWidth = compositionLocalOf { WIDTH }

/** Buy Me a Coffee's own button artwork for [GlimReadmeButton], the lettering included. */
val GlimCoffeeMark = GlimBrandMark("coffee", tile = Color(0xFFFFDD00), ink = Color(0xFF0D0C22), folder = "app-marks")

/**
 * The width of each button when as many as fit at 160dp share [room], in whole
 * pixels: FlowRow rounds a fraction up in every button and every gap, and the
 * last button would drop to the next line.
 */
internal fun Density.readmeWidth(room: Int): Int {
    val gap = ceil(GAP.toPx()).toInt()
    val across = ((room + gap) / (WIDTH.roundToPx() + gap)).coerceAtLeast(1)
    return (room - gap * (across - 1)) / across
}

/** Sets [GlimReadmeButton]s side by side, all of one width, as many to a line as fit. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun GlimReadmeButtons(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    BoxWithConstraints(modifier.fillMaxWidth()) {
        CompositionLocalProvider(LocalReadmeWidth provides with(LocalDensity.current) { readmeWidth(constraints.maxWidth).toDp() }) {
            FlowRow(horizontalArrangement = Arrangement.spacedBy(GAP), verticalArrangement = Arrangement.spacedBy(GAP)) { content() }
        }
    }
}

@Composable
private fun ReadmeShell(fill: Color, onClick: () -> Unit, modifier: Modifier, content: @Composable (lit: Boolean) -> Unit) {
    val colors = GlimTheme.colors
    val interaction = remember { MutableInteractionSource() }
    val lit by interaction.collectIsPressedAsState()
    Box(
        modifier
            .width(LocalReadmeWidth.current)
            .height(HEIGHT)
            .glimSurface(if (lit) fill else colors.stoneSurface2, glimOutline(colors.shape.pill))
            .clickable(interaction, indication = null, role = Role.Button, onClick = onClick),
        contentAlignment = Alignment.CenterStart,
    ) { content(lit) }
}

/**
 * A button in the shape of the README's: a brand's [glyph] in its resting
 * colour [rest] beside the [name], and the brand's own [fill] with [ink] on it
 * while a finger is on it. [litGlyph] takes the glyph's place meanwhile, such
 * as a book that opens, and [sub] is a second, smaller line.
 */
@Composable
fun GlimReadmeButton(
    name: String,
    glyph: GlimGlyphData,
    rest: Color,
    fill: Color,
    ink: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    litGlyph: GlimGlyphData = glyph,
    sub: String? = null,
) = ReadmeShell(fill, onClick, modifier) { lit ->
    val colors = GlimTheme.colors
    Row(Modifier.padding(start = 24.dp, end = 10.dp), Arrangement.spacedBy(7.dp), Alignment.CenterVertically) {
        Box(Modifier.size(32.dp, 25.dp), contentAlignment = Alignment.Center) {
            GlimGlyph(if (lit) litGlyph else glyph, size = 25.dp, color = if (lit) ink else rest)
        }
        Column {
            BasicText(
                name,
                maxLines = 1,
                autoSize = TextAutoSize.StepBased(9.sp, GlimMetrics.textBody, 0.5.sp),
                style = glimType(GlimMetrics.textBody, 0f, GlimType.strong, if (lit) ink else colors.stoneText),
            )
            if (sub != null) GlimText(sub, step = GlimTextStep.Meta, color = if (lit) ink else colors.stoneTextSub)
        }
    }
}

/** The same button drawn from a vendor's own [art], whose lettering stands for the [name]. */
@Composable
fun GlimReadmeButton(name: String, art: GlimBrandMark, onClick: () -> Unit, modifier: Modifier = Modifier) =
    ReadmeShell(art.tile, onClick, modifier.semantics { contentDescription = name }) { lit ->
        GlimMark(art, Modifier.size(WIDTH, 46.6.dp), lit)
    }
