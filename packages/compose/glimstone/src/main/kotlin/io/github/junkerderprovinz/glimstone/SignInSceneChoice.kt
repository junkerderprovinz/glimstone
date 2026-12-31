package io.github.junkerderprovinz.glimstone

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Lets somebody pick the picture of the lock screen, as `SignInSceneChoice` in
 * the core: a small screen for each, made of the app's own [mark] in the
 * theme's colours, with its name under it. It belongs with the other settings
 * of the look.
 */
@Composable
fun GlimSignInSceneChoice(value: GlimSignInScene, onChange: (GlimSignInScene) -> Unit, mark: GlimSignInMark, modifier: Modifier = Modifier) {
    val words = GlimTheme.words.signInScene
    // Four tiles to a line or two, never three and one.
    ChoiceColumns({ if (it < 560.dp) 2 else 4 }, modifier.selectableGroup().semantics { contentDescription = words.label }) {
        for (scene in GlimSignInScene.entries) SceneTile(scene, words.of(scene), scene == value, mark) { onChange(scene) }
    }
}

@Composable
private fun SceneTile(scene: GlimSignInScene, name: String, picked: Boolean, mark: GlimSignInMark, onPick: () -> Unit) {
    val colors = GlimTheme.colors
    val shape = glimOutline(colors.shape.control)
    val interaction = remember { MutableInteractionSource() }
    val focused by interaction.collectIsFocusedAsState()
    val sketch by produceState<ImageBitmap?>(null, scene, mark, colors) {
        value = withContext(Dispatchers.Default) {
            val page = GlimSignInPage(!colors.isLight, colors.stoneGround.toArgb())
            glimSignInSketch(scene, mark, page, colors.stoneSurface.toArgb(), colors.stoneText.toArgb(), colors.accent.toArgb(), 360).asImageBitmap()
        }
    }
    Column(
        Modifier
            .glimFocusRing(focused, colors.shape.control, colors.focusRing)
            .clip(shape)
            .background(colors.stoneSurface2)
            .border(if (picked) 3.dp else 1.dp, if (picked) colors.accent else colors.stoneBorder, shape)
            .selectable(picked, interaction, indication = null, role = Role.RadioButton, onClick = onPick),
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(SKETCH_W / SKETCH_H)) {
            sketch?.let { Image(it, null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
        }
        GlimText(
            name,
            Modifier.fillMaxWidth().padding(GlimMetrics.space3, GlimMetrics.space4),
            step = GlimTextStep.Subline,
            weight = if (picked) GlimType.strong else GlimType.regular,
            textAlign = TextAlign.Center,
        )
    }
}

/** The size a small picture is laid out for, a short phone. */
private const val SKETCH_W = 320f
private const val SKETCH_H = 460f

/**
 * One still picture of a lock screen, [width] pixels wide, for a picker: the
 * scene with the app's own logo and the form hinted at. The colours are the
 * page's own as ARGB numbers.
 */
fun glimSignInSketch(scene: GlimSignInScene, mark: GlimSignInMark, page: GlimSignInPage, surface: Int, text: Int, accent: Int, width: Int): Bitmap {
    val scale = width / SKETCH_W
    val out = Bitmap.createBitmap(width, (SKETCH_H * scale).toInt(), Bitmap.Config.ARGB_8888)
    val canvas = Canvas(out)
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    canvas.drawColor(page.ground)
    canvas.scale(scale, scale)
    fun bar(x: Float, y: Float, w: Float, h: Float, colour: Int, round: Float) {
        paint.color = colour
        canvas.drawRoundRect(RectF(x, y, x + w, y + h), round, round, paint)
    }

    val top: Float
    if (scene == GlimSignInScene.Plain) {
        top = 230f
        bar(24f, 80f, 272f, 300f, surface, 20f)
        val side = 96 * mark.grow
        val logo = mark.picture((side * scale).toInt())
        canvas.drawBitmap(logo, null, RectF(160 - side / 2, 150 - side / 2, 160 + side / 2, 150 + side / 2), Paint(Paint.FILTER_BITMAP_FLAG))
    } else {
        top = 300f
        val place = signInPlace(scene, SKETCH_W, SKETCH_H, 24f, top)
        val frame = SignInFrame().apply {
            w = place.w
            h = place.h
            x = place.x
            y = place.y
            r = place.r
            wall = place.wall
            dark = page.dark
            ground = page.ground
            s = ARRIVED
            reach = 0f
        }
        val painter = signInPainter(scene, mark)
        painter.lay(frame)
        painter.paint(canvas, frame)
        SignInLogo(scene, mark, scale).paint(canvas, frame)
    }
    bar(80f, top, 160f, 28f, mix(page.ground, text, 0.8f), 8f)
    bar(100f, top + 46, 120f, 10f, mix(page.ground, text, 0.4f), 5f)
    bar(44f, top + 78, 232f, 46f, accent, 12f)
    return out
}
