package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.absoluteOffset
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.AbsoluteAlignment
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.launch

/** The typeface of the house's banners, for the app's name on a sign-in screen. */
val GlimBreeSerif = FontFamily(Font(R.font.bree_serif))

private val Rise = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
private val Go = CubicBezierEasing(0.6f, 0f, 0.9f, 0.3f)

// The plain card's logo turns REFUSED on a refusal: milliseconds until it is red, starts to fade and
// has its colours back. A second refusal meanwhile starts over from the red of that moment.
private const val RED_FULL = 90
private const val RED_UNTIL = 500
private const val RED_GONE = 900

/** How much red covers the logo. The rest lets its edges show. */
private const val RED_SHARE = 0.8f

/**
 * The screen over an app that waits for the phone's own lock, in the picture
 * the user picked for the web's sign-in page. It lies over the app's content
 * and takes every touch while [locked]. Once that turns false the picture opens
 * the way: it stays for about a second, the app under it takes touches at once,
 * and [onGone] says when nothing is left of it.
 *
 * [hint] is the line under the app's [name], [unlock] the button that asks for
 * the phone's lock again. Each step up of [refusals] shows a refusal: the
 * picture turns red for about a second and the form shakes. Without a [mark], or
 * with [GlimSignInScene.Plain], it is a plain card, whose logo does the same.
 */
@Composable
fun GlimLockScreen(
    locked: Boolean,
    name: String,
    unlock: String,
    onUnlock: () -> Unit,
    modifier: Modifier = Modifier,
    hint: String? = null,
    mark: GlimSignInMark? = null,
    scene: GlimSignInScene = GlimSignInScene.Default,
    refusals: Int = 0,
    onGone: () -> Unit = {},
) {
    var shown by remember { mutableStateOf(locked) }
    if (locked) shown = true
    if (!shown) return
    val gone = {
        shown = false
        onGone()
    }
    if (mark == null || scene == GlimSignInScene.Plain) {
        LaunchedEffect(locked) { if (!locked) gone() }
        PlainLock(name, unlock, onUnlock, hint, mark, refusals, modifier)
    } else {
        PictureLock(locked, name, unlock, onUnlock, hint, mark, scene, refusals, gone, modifier)
    }
}

@Composable
private fun PictureLock(
    locked: Boolean,
    name: String,
    unlock: String,
    onUnlock: () -> Unit,
    hint: String?,
    mark: GlimSignInMark,
    scene: GlimSignInScene,
    refusals: Int,
    onGone: () -> Unit,
    modifier: Modifier,
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val reach = motion.signinReach
    val context = LocalContext.current
    val picture = remember { GlimSignInSceneView(context) }
    LaunchedEffect(locked) { if (!locked) picture.leave(onGone) }
    val shake = remember { Animatable(0f) }
    LaunchedEffect(refusals) {
        if (refusals == 0) return@LaunchedEffect
        picture.refuse()
        shake.shake(motion)
    }
    val form by animateFloatAsState(if (locked) 1f else 0f, tween(if (reach == 0f) 0 else 300, easing = Go), label = "form")

    val touches = if (!locked) Modifier else Modifier.pointerInput(picture) {
        awaitPointerEventScope {
            while (true) {
                val finger = awaitPointerEvent(PointerEventPass.Initial).changes.first()
                if (finger.pressed) picture.point(finger.position.x, finger.position.y) else picture.lift()
            }
        }
    }
    var screen by remember { mutableStateOf<LayoutCoordinates?>(null) }
    BoxWithConstraints(modifier.fillMaxSize().onPlaced { screen = it }.then(touches)) {
        AndroidView({ picture }, Modifier.fillMaxSize(), update = {
            it.show(scene, mark, GlimSignInPage(!colors.isLight, colors.stoneGround.toArgb()), reach)
        })
        val wide = signInWide(maxWidth.value)
        // The picture stands on the left in every language, so the form keeps to the right. It is
        // further from the side than a camera reaches, so only the bars above and below count.
        val place = if (wide) {
            Modifier.align(AbsoluteAlignment.CenterRight).fillMaxHeight().absoluteOffset(x = maxWidth * -0.09f).width((maxWidth * 0.28f).coerceIn(272.dp, 368.dp))
                .windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Vertical))
        } else {
            Modifier.align(Alignment.BottomCenter).fillMaxHeight().widthIn(max = 468.dp).fillMaxWidth().safeDrawingPadding().padding(horizontal = GlimMetrics.space10)
        }
        Column(
            place.padding(vertical = GlimMetrics.space10).graphicsLayer {
                alpha = form
                translationX = shake.value.dp.toPx()
                translationY = (1 - form) * 14.dp.toPx()
            },
            verticalArrangement = Arrangement.spacedBy(GlimMetrics.space9, if (wide) Alignment.CenterVertically else Alignment.Bottom),
            horizontalAlignment = if (wide) Alignment.Start else Alignment.CenterHorizontally,
        ) {
            val align = if (wide) TextAlign.Start else TextAlign.Center
            BasicText(
                name,
                Modifier.rise(0, reach).fillMaxWidth().semantics { heading() }.onGloballyPositioned {
                    val at = screen?.localPositionOf(it) ?: return@onGloballyPositioned
                    picture.form(at.x, at.y)
                },
                maxLines = 1,
                autoSize = TextAutoSize.StepBased(20.sp, 43.sp, 1.sp),
                style = TextStyle(fontFamily = GlimBreeSerif, fontSize = 43.sp, lineHeight = 1.05.em, color = colors.stoneText, textAlign = align),
            )
            if (hint != null) GlimText(hint, Modifier.rise(1, reach), color = colors.stoneTextSub, textAlign = align)
            GlimButton(
                unlock,
                if (!locked) null else ({
                    picture.strike()
                    onUnlock()
                }),
                Modifier.rise(2, reach).fillMaxWidth().heightIn(min = 52.dp),
                tone = GlimTone.Accent,
                size = GlimButtonSize.Key,
            )
        }
    }
}

/** The parts of the form come up one after the other as the screen opens. */
@Composable
private fun Modifier.rise(order: Int, reach: Float): Modifier {
    val up = remember { Animatable(if (reach == 0f) 1f else 0f) }
    LaunchedEffect(Unit) { up.animateTo(1f, tween(700, 350 + order * 70, Rise)) }
    return graphicsLayer {
        alpha = up.value
        translationY = (1 - up.value) * 18.dp.toPx()
    }
}

@Composable
private fun PlainLock(name: String, unlock: String, onUnlock: () -> Unit, hint: String?, mark: GlimSignInMark?, refusals: Int, modifier: Modifier) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    val shake = remember { Animatable(0f) }
    val red = remember { Animatable(0f) }
    LaunchedEffect(refusals) {
        if (refusals == 0 || motion == GlimMotion.Off) return@LaunchedEffect
        launch { shake.shake(motion) }
        red.animateTo(0f, keyframes {
            durationMillis = RED_GONE
            1f at RED_FULL
            1f at RED_UNTIL
        })
    }
    // Touches that miss the card end here instead of reaching the app under it.
    Box(modifier.fillMaxSize().background(colors.stoneGround).pointerInput(Unit) {}.safeDrawingPadding().padding(GlimMetrics.space10), contentAlignment = Alignment.Center) {
        GlimCard(Modifier.widthIn(max = 384.dp).fillMaxWidth()) {
            Column(Modifier.fillMaxWidth().graphicsLayer { translationX = shake.value.dp.toPx() }, Arrangement.spacedBy(GlimMetrics.space8), Alignment.CenterHorizontally) {
                if (mark != null) {
                    val size = 96.dp * mark.grow
                    val pixels = with(LocalDensity.current) { size.roundToPx() }
                    Image(remember(mark, pixels) { mark.picture(pixels).asImageBitmap() }, null, Modifier.size(size),
                        colorFilter = ColorFilter.tint(Color(REFUSED).copy(alpha = red.value * RED_SHARE), BlendMode.SrcAtop))
                }
                GlimText(name, Modifier.semantics { heading() }, step = GlimTextStep.Status, weight = GlimType.strong, textAlign = TextAlign.Center)
                if (hint != null) GlimText(hint, color = colors.stoneTextSub, textAlign = TextAlign.Center)
                GlimButton(unlock, onUnlock, Modifier.fillMaxWidth(), tone = GlimTone.Accent, size = GlimButtonSize.Key)
            }
        }
    }
}
