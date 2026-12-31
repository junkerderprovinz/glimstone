package io.github.junkerderprovinz.glimstone

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.isSelectable
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextReplacement
import androidx.compose.ui.test.requestFocus
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "de-w320dp-h640dp")
class UnitFieldTest {
    @get:Rule
    val compose = createComposeRule()

    private val times = listOf(GlimUnitChoice("s", "Sekunden"), GlimUnitChoice("m", "Minuten"), GlimUnitChoice("h", "Stunden"))

    private var amount by mutableStateOf(5)
    private var unit by mutableStateOf("s")
    private val handed = mutableListOf<Int>()

    private fun show(fontScale: Float = 1f, content: @Composable () -> Unit) = compose.setContent {
        CompositionLocalProvider(LocalDensity provides Density(LocalDensity.current.density, fontScale)) {
            GlimStoneTheme(dark = true, motion = GlimMotion.Off, content = content)
        }
    }

    @Composable
    private fun Percent(min: Int = 0, max: Int = 100, enabled: Boolean = true) =
        GlimUnitField(amount, { amount = it; handed += it }, "%", label = "Akku", min = min, max = max, enabled = enabled)

    @Composable
    private fun Interval(units: List<GlimUnitChoice<String>> = times, label: String? = "Abstand", error: String? = null, enabled: Boolean = true) =
        GlimUnitField(amount, { amount = it; handed += it }, unit, { unit = it }, units, "Einheit", Modifier.testTag("field"), label, error = error, enabled = enabled)

    private fun named(name: String) = compose.onNodeWithContentDescription(name)

    private fun SemanticsNodeInteraction.type(text: String) = performTextReplacement(text)

    private fun SemanticsNodeInteraction.holds(text: String) =
        assert(SemanticsMatcher("holds $text") { it.config[SemanticsProperties.EditableText].text == text })

    private fun SemanticsNodeInteraction.layout(): TextLayoutResult =
        mutableListOf<TextLayoutResult>().also { fetchSemanticsNode().config[SemanticsActions.GetTextLayoutResult].action!!(it) }.single()

    private fun SemanticsNodeInteraction.width() = getBoundsInRoot().let { it.right - it.left }

    @Test
    fun aScreenReaderHearsTheUnitWithTheNumbersName() {
        show { Percent() }
        named("Akku, %").assert(hasSetTextAction()).holds("5")
    }

    @Test
    fun theNameOfItsRowNamesTheField() {
        show { GlimFieldRow("Abstand") { Interval(label = null) } }
        named("Abstand, Sekunden").assert(hasSetTextAction())
    }

    @Test
    fun onlyWholeNumbersInRangeAreHandedOut() {
        show { Percent(min = 1) }
        named("Akku, %").run {
            type("500")
            type("")
            type("4x")
            type("50")
        }
        compose.waitForIdle()
        assertEquals(listOf(50), handed)
    }

    @Test
    fun anEmptiedFieldCountsAsZeroWhereZeroIsAllowed() {
        show { Percent() }
        named("Akku, %").type("")
        compose.waitForIdle()
        assertEquals(listOf(0), handed)
        named("Akku, %").holds("")
    }

    @Test
    fun aFieldThatLosesTheKeysShowsItsValueAgain() {
        show {
            Column {
                Interval()
                GlimTextField(TextFieldState(), "Name")
            }
        }
        named("Abstand, Sekunden").requestFocus().type("")
        named("Abstand, Sekunden").holds("")
        named("Name").requestFocus()
        named("Abstand, Sekunden").holds("0")
    }

    @Test
    fun aValueSetByTheAppTakesThePlaceOfWhatWasTyped() {
        show { Percent() }
        named("Akku, %").requestFocus().type("50")
        compose.waitForIdle()
        amount = 80
        named("Akku, %").holds("80")
    }

    @Test
    fun aValueTheAppStoresLateDoesNotUndoTheNextDigit() {
        show { GlimUnitField(amount, { handed += it }, "%", label = "Akku") }
        named("Akku, %").requestFocus().type("1")
        compose.waitForIdle()
        named("Akku, %").type("12")
        compose.waitForIdle()
        amount = 1
        named("Akku, %").holds("12")
        amount = 12
        named("Akku, %").holds("12")
        assertEquals(listOf(1, 12), handed)
    }

    @Test
    fun pickingAUnitKeepsTheNumberAndClosesTheList() {
        show { Interval() }
        named("Einheit")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.DropdownList))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Sekunden"))
            .performClick()
        compose.onNode(isSelectable() and SemanticsMatcher.expectValue(SemanticsProperties.Selected, true)).assertTextEquals("Sekunden")
        compose.onNodeWithText("Minuten").performClick()
        assertEquals("m", unit)
        assertTrue(handed.isEmpty())
        compose.onNodeWithText("Stunden").assertDoesNotExist()
        named("Einheit").assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Minuten"))
        named("Abstand, Minuten").holds("5")
    }

    @Test
    fun theListMarksTheUnitInUse() {
        unit = "h"
        show { Interval() }
        named("Einheit").performClick()
        compose.onNode(isSelectable() and SemanticsMatcher("Stunden") { n -> n.config[SemanticsProperties.Text].any { it.text == "Stunden" } }).assertIsSelected()
    }

    @Test
    fun theWidthStaysWhateverUnitIsPicked() {
        show { Interval(listOf(GlimUnitChoice("s", "s"), GlimUnitChoice("m", "Kalendermonate"))) }
        val short = compose.onNodeWithTag("field").width()
        unit = "m"
        assertEquals(short, compose.onNodeWithTag("field").width())
    }

    @Test
    fun everyDigitStaysInSightInLargeTypeOnANarrowPhone() {
        amount = 999
        show(1.5f) {
            Box(Modifier.width(280.dp)) { GlimFieldRow("Aufbewahrung") { Interval(listOf(GlimUnitChoice("s", "Kalendermonate und Kalenderwochen")), label = null) } }
        }
        val number = named("Aufbewahrung, Kalendermonate und Kalenderwochen")
        val room = named("Einheit").getBoundsInRoot().left - number.getBoundsInRoot().left - GlimMetrics.space6
        val digits = with(compose.density) { number.layout().multiParagraph.maxIntrinsicWidth.toDp() }
        assertTrue("$digits in $room", digits <= room)
        assertTrue(compose.onNodeWithTag("field").width() <= 280.dp)
    }

    @Test
    fun aUnitListFitsBesideTheNumberInLargeTypeOnANarrowPhone() {
        show(1.5f) { Box(Modifier.width(280.dp)) { GlimFieldRow("Abstand") { Interval(label = null) } } }
        assertFalse(compose.onNodeWithText("Sekunden", useUnmergedTree = true).layout().hasVisualOverflow)
    }

    @Test
    fun theFieldGrowsWithTheFontSize() {
        show(2f) { Interval() }
        assertTrue(compose.onNodeWithTag("field").getBoundsInRoot().let { it.bottom - it.top } > GlimMetrics.btnH)
        assertFalse(compose.onNodeWithText("Sekunden", useUnmergedTree = true).layout().didOverflowHeight)
    }

    @Test
    fun aLongErrorWrapsUnderTheFieldWithoutWideningIt() {
        val message = "Zwischen einer Sekunde und dreißig Kalendertagen"
        var error by mutableStateOf<String?>(null)
        show { Interval(error = error) }
        val calm = compose.onNodeWithTag("field").width()
        error = message
        compose.onNodeWithText(message).assertExists()
        assertEquals(calm, compose.onNodeWithTag("field").width())
        named("Abstand, Sekunden").assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, message))
    }

    @Test
    fun aDisabledFieldTakesNeitherANumberNorAUnit() {
        show { Interval(enabled = false) }
        named("Abstand, Sekunden").assertIsNotEnabled()
        named("Einheit").assertIsNotEnabled()
    }

    @Test
    fun theListOpensUnderTheFieldAndEndsWhereItEnds() {
        val place = UnderField(4)
        val window = IntSize(320, 640)
        val list = IntSize(180, 140)
        val field = IntRect(IntOffset(100, 200), IntSize(150, 32))
        assertEquals(IntOffset(70, 236), place.calculatePosition(field, window, LayoutDirection.Ltr, list))
        assertEquals(IntOffset(100, 236), place.calculatePosition(field, window, LayoutDirection.Rtl, list))
        assertEquals(IntOffset(70, 456), place.calculatePosition(field.translate(0, 400), window, LayoutDirection.Ltr, list))
        assertEquals(0, place.calculatePosition(field.translate(-90, 0), window, LayoutDirection.Ltr, list).x)
    }

    @Test
    fun whatFitsNeitherUnderNorOverTheFieldStandsBesideIt() {
        val place = UnderField(4)
        val window = IntSize(800, 360)
        val picture = IntSize(248, 310)
        assertEquals(IntOffset(378, 4), place.calculatePosition(IntRect(IntOffset(630, 84), IntSize(134, 32)), window, LayoutDirection.Ltr, picture))
        assertEquals(IntOffset(378, 46), place.calculatePosition(IntRect(IntOffset(630, 220), IntSize(134, 32)), window, LayoutDirection.Ltr, picture))
        assertEquals(IntOffset(174, 45), place.calculatePosition(IntRect(IntOffset(36, 184), IntSize(134, 32)), window, LayoutDirection.Rtl, picture))
    }

    @Test
    fun theFieldStaysLitWhileItsListIsOpen() {
        show { Box(Modifier.background(Color.Black)) { Interval() } }
        fun ground() = named("Abstand, Sekunden").captureToImage().toPixelMap()[4, 16]
        assertEquals(Color(0xFF131313), ground())
        named("Einheit").performClick()
        assertEquals(Color(0xFF212121), ground())
    }
}
