package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.dp
import kotlin.random.Random

/**
 * The one raised surface. It carries the elevation itself, lit by the light
 * engine. Never nest it (rule 1), put a [GlimWell] inside instead. A [title]
 * stands in the accent notch across the top edge and is the card's heading,
 * and an [action], one control for the whole card, sits across the same edge
 * at the end.
 */
@Composable
fun GlimCard(
    modifier: Modifier = Modifier,
    padding: PaddingValues = PaddingValues(20.dp),
    title: String? = null,
    action: (@Composable () -> Unit)? = null,
    content: @Composable BoxScope.() -> Unit,
) {
    val colors = GlimTheme.colors
    // Without cards a card keeps its room but draws no surface, as on the web.
    val flat = GlimTheme.engines.layout == GlimLayout.Flat
    Box(
        modifier.glimSurface(
            color = if (flat) Color.Transparent else colors.stoneSurface,
            shape = glimOutline(colors.shape.card),
            shadows = if (flat) emptyList() else GlimTheme.lighting.raised,
        ),
        propagateMinConstraints = true,
    ) {
        // The heading takes no room of its own, but the gap under it stays, as in the web's column.
        Box(Modifier.padding(padding).padding(top = if (title != null) GlimMetrics.space8 else 0.dp), content = content)
        if (title != null) GlimNotch(title, Modifier.wrapContentSize(Alignment.TopStart))
        if (action != null) {
            Box(
                Modifier
                    .wrapContentSize(Alignment.TopEnd)
                    .offset(x = -GlimMetrics.space8)
                    .straddle()
                    .glimSurface(
                        if (flat) Color.Transparent else colors.stoneSurface,
                        glimOutline(colors.shape.pill),
                        if (flat) emptyList() else GlimTheme.lighting.notch,
                    ),
                contentAlignment = Alignment.Center,
            ) { action() }
        }
    }
}

// Centres what it holds on the top edge, half above it and half below.
internal fun Modifier.straddle(): Modifier = layout { measurable, constraints ->
    val placeable = measurable.measure(constraints)
    layout(placeable.width, placeable.height) { placeable.place(0, -placeable.height / 2) }
}

/**
 * An inset well for tracks, drop zones and quiet groupings. Its corner nests
 * in the card's, so the two curves run side by side.
 */
@Composable
fun GlimWell(modifier: Modifier = Modifier, padding: PaddingValues = PaddingValues(12.dp), content: @Composable BoxScope.() -> Unit) {
    val colors = GlimTheme.colors
    Box(modifier.glimSurface(colors.stoneSurface2, glimOutline(colors.shape.nested)).padding(padding), content = content)
}

/**
 * The stone, the light engine's hidden level: a fine grain over what the
 * modifier is on. Put it round the page.
 */
@Composable
fun Modifier.glimGrain(): Modifier =
    if (GlimTheme.engines.light != GlimLight.Stone) this else drawWithContent {
        drawContent()
        drawRect(ShaderBrush(ImageShader(grain, TileMode.Repeated, TileMode.Repeated)), alpha = 0.07f, blendMode = BlendMode.Overlay)
    }

// One tile of grey specks, made once and repeated over the page.
private val grain: ImageBitmap by lazy {
    val side = 160
    val random = Random(53)
    val pixels = IntArray(side * side) {
        val grey = 90 + random.nextInt(76)
        (random.nextInt(256) shl 24) or (grey shl 16) or (grey shl 8) or grey
    }
    android.graphics.Bitmap.createBitmap(pixels, side, side, android.graphics.Bitmap.Config.ARGB_8888).asImageBitmap()
}
