import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:glimstone/glimstone.dart';

import 'support.dart';

List<String> steps(GlimTheme g) => [
      for (final c in [
        g.stoneGround,
        g.stoneSidebar,
        g.stoneSurface,
        g.stoneSurface2,
        g.stoneSurface3,
        g.stoneHoverRaised,
        g.surfaceOverlay,
        g.toggleOff,
        g.toggleKnob,
        g.stoneBorder,
        g.stoneText,
        g.stoneTextSub,
        g.stoneTextMuted,
        g.sidebarText,
        g.fieldPlaceholder,
      ])
        hex(c),
    ];

void main() {
  const blue = Color(0xFF1D99F3);

  for (final (name, base) in [('light', GlimTheme.light), ('dark', GlimTheme.dark), ('OLED', GlimTheme.oled)]) {
    test('the default accent gives back the stone the tokens were built on, on $name', () {
      expect(steps(base.withAccent(base.accent)), steps(base));
    });
  }

  // What the browser paints for the relative oklch() of each step on #1D99F3.
  test('a picked accent tints the stone as the web does', () {
    final light = GlimTheme.light.withAccent(blue);
    final dark = GlimTheme.dark.withAccent(blue);
    final oled = GlimTheme.oled.withAccent(blue);
    expect(hex(light.stoneGround), '#F4F7FA');
    expect(hex(light.stoneSurface3), '#DDE0E3');
    expect(hex(light.stoneText), '#13161A');
    expect(hex(dark.stoneGround), '#0D1115');
    expect(hex(dark.toggleKnob), '#12171B');
    expect(hex(dark.surfaceOverlay), '#23282D');
    expect(hex(oled.stoneSurface), '#171B20');
    expect(hex(oled.stoneSurface3), '#32373C');
  });

  test('a grey accent leaves the stone grey', () {
    final dark = GlimTheme.dark.withAccent(const Color(0xFF777777));
    expect(hex(dark.stoneGround), '#101010');
    expect(hex(dark.surfaceOverlay), '#282828');
    expect(hex(GlimTheme.light.withAccent(const Color(0xFF777777)).stoneText), '#161616');
  });

  test('the OLED ground stays black and the light floating surface white', () {
    expect(GlimTheme.oled.withAccent(blue).stoneGround, const Color(0xFF000000));
    expect(GlimTheme.light.withAccent(blue).surfaceOverlay, const Color(0xFFFFFFFF));
  });

  test('the strengths are neutral, soft and strong, soft the default, at the factors of tokens.css', () {
    expect(GlimToneStrength.values.map((s) => s.factor), [0.0, 1.0, 3.0]);
    expect(glimDefaultToneStrength, GlimToneStrength.soft);
  });

  test('a ground tone of its own tints the stone apart from the accent', () {
    const sunflower = Color(0xFFFCC419);
    final toned = GlimTheme.dark.withAccent(sunflower).withTone(blue);
    expect(toned.accent, sunflower);
    expect(steps(toned), steps(GlimTheme.dark.withAccent(blue)));
  });

  test('the soft strength gives back the stone the accent alone gives', () {
    expect(steps(GlimTheme.light.withTone(blue, strength: GlimToneStrength.soft)), steps(GlimTheme.light.withAccent(blue)));
  });

  test('a neutral tone leaves the stone grey', () {
    final c = GlimTheme.dark.withTone(blue, strength: GlimToneStrength.neutral).stoneSurface;
    expect([(c.r * 255).round(), (c.g * 255).round()], [(c.b * 255).round(), (c.b * 255).round()]);
  });

  test('a strong tone moves the stone further from grey than a soft one', () {
    int spread(Color c) => ((c.b - c.r) * 255).round().abs();
    final soft = GlimTheme.dark.withTone(blue).stoneSurface;
    final strong = GlimTheme.dark.withTone(blue, strength: GlimToneStrength.strong).stoneSurface;
    expect(spread(strong), greaterThan(spread(soft) * 2));
  });

  test('glimThemeData takes a ground tone and its strength', () {
    final glim = glimThemeData(Brightness.dark, accent: const Color(0xFFFCC419), tone: blue, toneStrength: GlimToneStrength.strong).extension<GlimTheme>()!;
    expect(steps(glim), steps(GlimTheme.dark.withTone(blue, strength: GlimToneStrength.strong)));
  });

  test('glimThemeData takes the accent and tints the theme with it', () {
    final glim = glimThemeData(Brightness.dark, accent: blue).extension<GlimTheme>()!;
    expect(glim.accent, blue);
    expect(hex(glim.stoneGround), '#0D1115');
  });
}
