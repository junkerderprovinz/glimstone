package io.github.junkerderprovinz.glimstone

import android.os.Build
import android.view.View
import android.view.Window
import android.view.WindowInsetsController

// A dialog window keeps the grey veil over a three-button bar even when the app turns it off
// for its own window, so each layer that reaches under the bar turns it off for itself.
internal fun Window.clearNavigationBar() {
    if (Build.VERSION.SDK_INT >= 29) isNavigationBarContrastEnforced = false
}

/** Draws the navigation buttons dark on a [lightSurface] and white on a dark one. */
internal fun Window.navigationButtonsFor(lightSurface: Boolean) {
    if (Build.VERSION.SDK_INT >= 30) {
        val flag = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
        insetsController?.setSystemBarsAppearance(if (lightSurface) flag else 0, flag)
    } else if (Build.VERSION.SDK_INT >= 26) {
        @Suppress("DEPRECATION")
        decorView.run {
            val flag = View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
            systemUiVisibility = if (lightSurface) systemUiVisibility or flag else systemUiVisibility and flag.inv()
        }
    }
}
