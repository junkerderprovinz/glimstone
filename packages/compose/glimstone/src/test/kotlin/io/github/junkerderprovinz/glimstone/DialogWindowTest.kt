package io.github.junkerderprovinz.glimstone

import android.view.Window
import android.view.WindowInsetsController
import androidx.compose.runtime.Composable
import androidx.compose.ui.test.junit4.v2.createComposeRule
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.shadows.ShadowDialog

@RunWith(RobolectricTestRunner::class)
class DialogWindowTest {
    @get:Rule
    val compose = createComposeRule()

    private fun dialogWindow(dark: Boolean, content: @Composable () -> Unit): Window {
        compose.setContent { GlimStoneTheme(dark = dark, motion = GlimMotion.Off, content = content) }
        compose.waitForIdle()
        return ShadowDialog.getLatestDialog().window!!
    }

    private fun lightNavigationIcons(window: Window): Boolean {
        val light = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
        return window.insetsController!!.systemBarsAppearance and light == light
    }

    @Test
    fun aSheetLeavesTheNavigationBarClear() {
        val window = dialogWindow(dark = true) { GlimSheet(true, "Backups", {}) {} }
        assertFalse(window.isNavigationBarContrastEnforced)
    }

    @Test
    fun aTourLeavesTheNavigationBarClear() {
        val steps = listOf(GlimTourStep("Your vaults", "Every backup you keep lives here."))
        val window = dialogWindow(dark = true) { GlimTour(rememberGlimTourState(), steps, true, {}) }
        assertFalse(window.isNavigationBarContrastEnforced)
    }

    @Test
    fun aSheetInTheLightThemeAsksForDarkNavigationIcons() {
        assertEquals(true, lightNavigationIcons(dialogWindow(dark = false) { GlimSheet(true, "Backups", {}) {} }))
    }

    @Test
    fun aSheetInTheDarkThemeAsksForLightNavigationIcons() {
        assertEquals(false, lightNavigationIcons(dialogWindow(dark = true) { GlimSheet(true, "Backups", {}) {} }))
    }
}
