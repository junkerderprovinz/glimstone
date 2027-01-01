package io.github.junkerderprovinz.glimstone

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.view.View
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowSystemClock
import java.time.Duration
import kotlin.math.abs

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class LockScreenTest {
    @get:Rule
    val compose = createComposeRule()

    private val mark = GlimSignInMark(
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#0000ff"/><g data-sheet="1"><rect x="40" y="40" width="20" height="20" fill="#ff0000"/></g></svg>""",
        listOf("#10243f", "#1d4370", "#2f6bb0", "#5d9be0", "#f2c65a"),
    )
    private val pictures = GlimSignInScene.entries - GlimSignInScene.Plain
    private val dark = GlimSignInPage(true, Color.rgb(20, 20, 20))

    private fun view(scene: GlimSignInScene, reach: Float = 1f) = GlimSignInSceneView(ApplicationProvider.getApplicationContext()).apply {
        measure(View.MeasureSpec.makeMeasureSpec(390, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(800, View.MeasureSpec.EXACTLY))
        layout(0, 0, 390, 800)
        show(scene, mark, dark, reach)
        form(24f, 560f)
    }

    /** Draws every frame, since the grains move on as they are painted. */
    private fun GlimSignInSceneView.run(seconds: Float) {
        val canvas = Canvas(Bitmap.createBitmap(390, 800, Bitmap.Config.ARGB_8888))
        repeat((seconds * 60).toInt()) {
            tick(1 / 60f)
            paint(canvas)
        }
    }

    private fun GlimSignInSceneView.shot() = Bitmap.createBitmap(390, 800, Bitmap.Config.ARGB_8888).also { paint(Canvas(it)) }

    private fun Bitmap.all() = IntArray(width * height).also { getPixels(it, 0, width, 0, 0, width, height) }

    @Test
    fun anUnknownSceneReadsAsTheDefault() {
        assertEquals(GlimSignInScene.Grains, GlimSignInScene.of(null))
        assertEquals(GlimSignInScene.Grains, GlimSignInScene.of("neon"))
        assertEquals(GlimSignInScene.Glass, GlimSignInScene.of("glass"))
    }

    @Test
    fun eachSheetCarriesOnlyItsOwnPartsOfTheLogo() {
        assertEquals(2, mark.sheetCount)
        val room = (100 * GlimSignInMark.ROOM).toInt()
        val middle = room + 50
        assertEquals(Color.BLUE, mark.sheet(0, 100).getPixel(middle, middle))
        assertEquals(Color.RED, mark.sheet(1, 100).getPixel(middle, middle))
        assertNotEquals(Color.BLUE, mark.sheet(1, 100).getPixel(room + 10, middle))
    }

    @Test
    fun aMiddleOffCentreGrowsTheBoxAroundTheLogo() {
        val svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100"/></svg>"""
        val colours = listOf("#000000", "#333333", "#666666", "#999999", "#cccccc")
        assertEquals(1f, GlimSignInMark(svg, colours).grow, 1e-4f)
        assertEquals(1.2f, GlimSignInMark(svg, colours, 50f to 60f).grow, 1e-4f)
    }

    @Test
    fun thePictureStaysClearOfTheForm() {
        for (scene in pictures) {
            val shot = view(scene).apply { run(6f) }.shot()
            for (y in 562 until 800 step 7) for (x in 0 until 390 step 13) {
                // The light behind the particles may still fade out over the name.
                assertEquals("$scene at $x, $y", Color.red(dark.ground).toFloat(), Color.red(shot.getPixel(x, y)).toFloat(), 10f)
            }
        }
    }

    @Test
    fun theLogoStaysOnAShortScreen() {
        for (scene in pictures) {
            val place = signInPlace(scene, 320f, 460f, 24f, 300f)
            assertTrue("$scene", place.y - place.r > 0 && place.y + place.r < 300f)
        }
    }

    @Test
    fun particlesOfALogoLargerThanItsBoxStayUnderTheUpperEdge() {
        for ((w, h, top) in listOf(Triple(320f, 460f, 300f), Triple(390f, 667f, 420f), Triple(360f, 560f, 340f))) {
            val place = signInPlace(GlimSignInScene.Grains, w, h, 24f, top, 1.25f)
            assertTrue("$w x $h", place.y - place.r * 1.25f >= place.y * 0.05f)
        }
    }

    @Test
    fun thePictureMovesUnlessMotionIsOff() {
        for (scene in pictures) {
            val moving = view(scene).apply { run(4f) }
            val before = moving.shot().all()
            moving.run(1f)
            assertFalse("$scene", before.contentEquals(moving.shot().all()))

            val still = view(scene, reach = 0f)
            assertTrue("$scene", still.shot().all().contentEquals(still.shot().all()))
            assertNotEquals("$scene", dark.ground, still.shot().getPixel(195, 216))
        }
    }

    @Test
    fun thePictureMovesOnUnderADraggedFinger() {
        for (scene in pictures) {
            val view = view(scene).apply { run(4f) }
            val canvas = Canvas(Bitmap.createBitmap(390, 800, Bitmap.Config.ARGB_8888))
            // Android hands over the finger's moves right before it draws the frame.
            fun frame() {
                ShadowSystemClock.advanceBy(Duration.ofMillis(16))
                view.point(120f, 216f)
                view.draw(canvas)
            }
            frame()
            val before = view.shot().all()
            repeat(20) { frame() }
            assertFalse("$scene", before.contentEquals(view.shot().all()))
        }
    }

    /** How far red stands above green and blue, on average. Below 0 for the blue mark. */
    private fun IntArray.red() = sumOf { Color.red(it) - (Color.green(it) + Color.blue(it)) / 2.0 } / size

    @Test
    fun aRefusalTurnsThePictureRedAndItsColoursComeBack() {
        for (scene in pictures) {
            val view = view(scene).apply { run(4f) }
            val before = view.shot().all().red()
            view.refuse()
            view.run(0.3f)
            val refused = view.shot().all().red()
            view.run(4f)
            val after = view.shot().all().red()
            assertTrue("$scene: $before, $refused, $after", refused > before + 4 && after < before + (refused - before) / 4)
        }
    }

    @Test
    fun aRefusalDrivesTheParticlesToEverySideButNotOverTheForm() {
        val view = view(GlimSignInScene.Grains).apply { run(4f) }
        view.refuse()
        view.run(0.4f)
        val shot = view.shot()
        fun grains(xs: IntRange, ys: IntRange) = ys.sumOf { y -> xs.count { x -> Color.red(shot.getPixel(x, y)) > 150 } }
        // The logo fills 31 to 359 across and 52 to 380 down.
        assertTrue("above", grains(0..389, 0..40) > 50)
        assertTrue("below", grains(0..389, 392..560) > 50)
        assertTrue("left", grains(0..20, 100..330) > 50)
        assertTrue("right", grains(369..389, 100..330) > 50)
        assertEquals(0, grains(0..389, 562..799))
    }

    @Test
    fun aStillPictureKeepsItsColoursOnARefusal() {
        for (scene in pictures) {
            val view = view(scene, reach = 0f)
            val before = view.shot().all()
            view.refuse()
            assertTrue("$scene", before.contentEquals(view.shot().all()))
        }
    }

    @Test
    fun aRefusalReddensTheLogoOfThePlainCardAndShakesItUnlessMotionIsOff() {
        var refusals by mutableStateOf(0)
        var motion by mutableStateOf(GlimMotion.Wild)
        compose.setContent {
            GlimStoneTheme(dark = true, motion = motion) {
                Box(Modifier.size(390.dp, 700.dp).testTag("page")) {
                    GlimLockScreen(true, "BombVault", "Unlock", {}, mark = mark, scene = GlimSignInScene.Plain, refusals = refusals)
                }
            }
        }
        fun left() = compose.onNodeWithText("BombVault").getUnclippedBoundsInRoot().left.value
        fun red() = compose.onNodeWithTag("page").captureToImage().asAndroidBitmap().all().red()
        compose.waitForIdle()
        val rest = left()
        val before = red()

        compose.mainClock.autoAdvance = false
        refusals = 1
        val places = List(12) {
            compose.mainClock.advanceTimeBy(32)
            left()
        }
        assertTrue("$places", places.any { abs(it - rest) > 1 })
        assertTrue("$before, ${red()}", red() > before + 2)
        compose.mainClock.advanceTimeBy(1_000)
        assertEquals(rest, left(), 0.1f)
        assertEquals(before, red(), 0.1)

        motion = GlimMotion.Off
        refusals = 2
        compose.mainClock.advanceTimeBy(200)
        assertEquals(rest, left(), 0.1f)
        assertEquals(before, red(), 0.1)
    }

    @Test
    fun theWayInLeavesNothingOfThePicture() {
        for (scene in pictures) {
            val view = view(scene).apply { run(4f) }
            view.leave {}
            view.run(1.8f)
            assertTrue("$scene", view.shot().all().all { Color.alpha(it) < 8 })
        }
    }

    @Test
    fun aStillPictureGoesAtOnce() {
        var gone = false
        view(GlimSignInScene.Glass, reach = 0f).leave { gone = true }
        assertTrue(gone)
    }

    @Test
    fun aLockedScreenTakesTheTouchesAndAnOpenOneLetsThemThrough() {
        for (scene in listOf(GlimSignInScene.Plain, GlimSignInScene.Paper)) aLock(scene)
    }

    private var scene by mutableStateOf(GlimSignInScene.Plain)
    private var locked by mutableStateOf(true)
    private var asked = 0
    private var touched = 0
    private var set = false

    private fun aLock(which: GlimSignInScene) {
        scene = which
        locked = true
        asked = 0
        touched = 0
        if (!set) compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                Box(Modifier.size(390.dp, 700.dp).testTag("page")) {
                    Box(Modifier.fillMaxSize().clickable { touched++ })
                    GlimLockScreen(locked, "BombVault", "Unlock", { asked++ }, hint = "Locked", mark = mark, scene = scene)
                }
            }
        }
        set = true
        compose.waitForIdle()
        compose.onNodeWithText("BombVault").assertExists()
        compose.onNodeWithTag("page").performTouchInput { down(topLeft); up() }
        assertEquals("$which", 0, touched)
        compose.onNodeWithContentDescription("Unlock").performClick()
        assertEquals("$which", 1, asked)

        locked = false
        compose.waitForIdle()
        compose.onNodeWithText("BombVault").assertDoesNotExist()
        compose.onNodeWithTag("page").performTouchInput { down(topLeft); up() }
        assertEquals("$which", 1, touched)
    }

    @Test
    @Config(qualifiers = "w900dp-h700dp")
    fun onAWideScreenTheFormStandsRightOfThePictureInBothReadingDirections() {
        var direction by mutableStateOf(LayoutDirection.Ltr)
        compose.setContent {
            CompositionLocalProvider(LocalLayoutDirection provides direction) {
                GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                    GlimLockScreen(true, "BombVault", "Unlock", {}, hint = "Locked", mark = mark, scene = GlimSignInScene.Paper)
                }
            }
        }
        for (each in LayoutDirection.entries) {
            direction = each
            compose.waitForIdle()
            val button = compose.onNodeWithContentDescription("Unlock").getUnclippedBoundsInRoot()
            val name = compose.onNodeWithText("BombVault").getUnclippedBoundsInRoot()
            assertTrue("$each: ${button.left}", button.left > 500.dp && button.right < 900.dp)
            assertEquals("$each", button.left.value, name.left.value, 1f)
        }
    }

    @Test
    @Config(qualifiers = "w360dp-h800dp", fontScale = 2f)
    fun aLongNameStaysOnOneLineInLargeText() {
        compose.setContent {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off) {
                GlimLockScreen(true, "KnightLoader", "Unlock", {}, hint = "Locked", mark = mark, scene = GlimSignInScene.Paper)
            }
        }
        val name = compose.onNodeWithText("KnightLoader").getUnclippedBoundsInRoot()
        assertTrue("${name.bottom - name.top}", name.bottom - name.top < 90.dp)
    }

    @Test
    fun thePickerNamesTheChosenScreenAndOpensOnItsPicture() {
        compose.setContent { GlimStoneTheme(dark = true, words = GlimWords.of("en")) { GlimSignInSceneChoice(GlimSignInScene.Grains, {}, mark) } }
        val field = compose.onNodeWithContentDescription("Sign-in screen")
        field.assert(hasStateDescription("Particles"))
        compose.onNodeWithContentDescription("Paper cut").assertDoesNotExist()
        field.performClick()
        compose.onNodeWithContentDescription("Paper cut").assertExists()
        compose.onNodeWithContentDescription("Stained glass").assertExists()
    }

    @Test
    fun anArrowOfThePickerChoosesRoundTheFourAndStaysOpen() {
        var picked by mutableStateOf(GlimSignInScene.Grains)
        compose.setContent { GlimStoneTheme(dark = true, words = GlimWords.of("en")) { GlimSignInSceneChoice(picked, { picked = it }, mark) } }
        compose.onNodeWithContentDescription("Sign-in screen").performClick()
        for (scene in listOf("Stained glass", "Plain", "Paper cut", "Particles", "Paper cut")) compose.onNodeWithContentDescription(scene).performClick()
        assertEquals(GlimSignInScene.Paper, picked)
        compose.onNodeWithContentDescription("Sign-in screen").assert(hasStateDescription("Paper cut"))
    }
}
