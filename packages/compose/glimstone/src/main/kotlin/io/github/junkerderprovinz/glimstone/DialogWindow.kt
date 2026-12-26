package io.github.junkerderprovinz.glimstone

import android.os.Build
import android.view.View
import android.view.Window
import android.view.WindowInsetsController

/**
 * Draws the navigation buttons dark on a [lightSurface] and white on a dark one. A dialog
 * window draws them white whatever the app's own window asks for.
 */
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
