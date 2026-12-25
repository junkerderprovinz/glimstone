import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:glimstone/glimstone.dart';

// The web's inks for the same accents, from packages/core/src/oklab.ts.
void expectNear(Color actual, int expected) {
  final want = Color(expected);
  for (final (a, b) in [(actual.r, want.r), (actual.g, want.g), (actual.b, want.b)]) {
    expect((a - b).abs(), lessThanOrEqualTo(1.5 / 255));
  }
}

double contrast(Color a, Color b) {
  final x = a.computeLuminance();
  final y = b.computeLuminance();
  return (math.max(x, y) + 0.05) / (math.min(x, y) + 0.05);
}

void main() {
  test('the light ramp darkens Sunflower onto its ink step', () {
    expectNear(GlimTheme.light.accentInk, 0xFF7C5F07);
  });

  test('a bright accent is its own ink on the dark ramp', () {
    expect(GlimTheme.dark.accentInk, GlimTheme.dark.accent);
  });

  test('a dim accent is lifted onto the dark ramp ink step', () {
    expectNear(GlimTheme.dark.copyWith(accent: const Color(0xFF1D99F3)).accentInk, 0xFF62B1F8);
  });

  test('a glyph keeps the accent clean on light and takes the ink on dark', () {
    expect(GlimTheme.light.accentGlyph, GlimTheme.light.accent);
    expect(GlimTheme.dark.accentGlyph, GlimTheme.dark.accentInk);
  });

  test('a lit glyph stands out on the hover and the wash for every preset accent', () {
    const presets = [0xFFFCC419, 0xFF1D99F3, 0xFF6FDC8C, 0xFFFF8389, 0xFFBE95FF, 0xFFFF832B, 0xFF3DDBD9, 0xFFFF7EB6];
    for (final preset in [GlimTheme.light, GlimTheme.dark, GlimTheme.oled]) {
      for (final accent in presets) {
        final g = preset.withAccent(Color(accent));
        final wash = Color.alphaBlend(g.accentSoft, g.stoneSurface);
        expect(contrast(g.accentGlyphLit, g.hover), greaterThanOrEqualTo(3), reason: '$accent on ${g.ramp}');
        expect(contrast(g.accentGlyphLit, wash), greaterThanOrEqualTo(3), reason: '$accent on ${g.ramp}');
      }
    }
    expect(GlimTheme.dark.accentGlyphLit, GlimTheme.dark.accentGlyph);
  });

  test('the focus ring is the ink', () {
    expect(GlimTheme.light.focusRing, GlimTheme.light.accentInk);
  });

  test('the hover is the accent a small step darker than surface3', () {
    expectNear(GlimTheme.dark.hover, 0xFF423822);
    expectNear(GlimTheme.oled.hover, 0xFF3A301B);
    expectNear(GlimTheme.light.hover, 0xFFE4D8BE);
  });

  test('the hover follows a picked accent', () {
    expectNear(GlimTheme.dark.withAccent(const Color(0xFF1D99F3)).hover, 0xFF2A3B4B);
    expectNear(GlimTheme.light.withAccent(const Color(0xFF1D99F3)).hover, 0xFFC7DCF1);
  });
}
