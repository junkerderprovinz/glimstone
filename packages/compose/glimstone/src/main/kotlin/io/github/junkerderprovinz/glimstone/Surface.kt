package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.unit.dp
import kotlin.random.Random

/**
 * The one raised surface. It carries the elevation itself, lit by the light
 * engine. Never nest it (rule 1), put a [GlimWell] inside instead.
 */
@Composable
fun GlimCard(modifier: Modifier = Modifier, padding: PaddingValues = PaddingValues(20.dp), content: @Composable BoxScope.() -> Unit) {
    val colors = GlimTheme.colors
    // Without cards a card keeps its room but draws no surface, as on the web.
    val flat = GlimTheme.engines.layout == GlimLayout.Flat
    Box(
        modifier
            .glimSurface(
                color = if (flat) Color.Transparent else colors.stoneSurface,
                shape = glimOutline(colors.shape.card),
                shadows = if (flat) emptyList() else GlimTheme.lighting.raised,
            )
            .padding(padding),
        content = content,
    )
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
