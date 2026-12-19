package io.github.junkerderprovinz.glimstone

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/**
 * The rows of a list picked for an action on many, by their keys in the order
 * they were picked. A long press on a row starts it, and while anything is
 * picked every press on a row turns its pick on or off.
 */
@Stable
class GlimListSelection<K> {
    private val picked = mutableStateListOf<K>()

    val selected: List<K> get() = picked

    /** Whether anything is picked, which turns a press on a row into a pick. */
    val active: Boolean get() = picked.isNotEmpty()

    operator fun contains(key: K): Boolean = key in picked

    fun toggle(key: K) {
        if (!picked.remove(key)) picked += key
    }

    /** Adds every key not yet picked, after the ones that are. */
    fun selectAll(keys: Iterable<K>) {
        for (key in keys) if (key !in picked) picked += key
    }

    fun clear() = picked.clear()
}

@Composable
fun <K> rememberGlimListSelection(): GlimListSelection<K> = remember { GlimListSelection() }

/**
 * The bar that stands over a list while rows of [selection] are picked: a
 * cross that lets them all go, named [clearLabel], how many there are in the
 * words [count] gives, such as "3 picked", and the [actions] that work on them.
 * It folds open with the first pick and away with the last.
 */
@Composable
fun GlimListSelectionBar(
    selection: GlimListSelection<*>,
    count: (Int) -> String,
    clearLabel: String,
    modifier: Modifier = Modifier,
    actions: @Composable RowScope.() -> Unit = {},
) {
    val colors = GlimTheme.colors
    val motion = GlimTheme.motion
    // The bar keeps its last number while it folds away, so the words leave with it.
    var shown by remember { mutableIntStateOf(0) }
    if (selection.active) shown = selection.selected.size
    val fade = tween<Float>(motion.contentDur, easing = motion.ease)
    AnimatedVisibility(
        visible = selection.active,
        modifier = modifier,
        enter = expandVertically(tween(motion.contentDur, easing = motion.ease)) + fadeIn(fade),
        exit = shrinkVertically(tween(motion.contentDur, easing = GlimLeaveEase)) + fadeOut(fade),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = GlimMetrics.btnH + GlimMetrics.space4)
                .glimSurface(colors.accentSoft, glimOutline(colors.shape.card))
                .padding(horizontal = GlimMetrics.space6, vertical = GlimMetrics.space2),
            horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space5),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            GlimDismiss(clearLabel, selection::clear, box = 24.dp, bleed = 0.dp)
            Text(
                count(shown),
                Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
                maxLines = 1,
                style = glimType(GlimMetrics.textBody, GlimType.TRACKING_BODY, GlimType.strong, colors.accentInk),
            )
            Row(horizontalArrangement = Arrangement.spacedBy(GlimMetrics.space1), verticalAlignment = Alignment.CenterVertically, content = actions)
        }
    }
}
