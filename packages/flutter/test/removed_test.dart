// The names GlimStone 5 removed, which glimstone-migrate rewrites in an app
// before it moves up.

import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

void main() {
  final sources = ['tokens.g.dart', 'engines.g.dart', 'theme.dart'].map((f) => File('lib/src/$f').readAsStringSync()).join('\n');

  test('no carbon name is left, as a getter or as an argument', () {
    expect(RegExp(r'\bcarbon[A-Z]\w*').hasMatch(sources), isFalse);
  });

  test('the solid state hovers are gone', () {
    expect(RegExp(r'\bstatus(Ok|Fail|Warn)Hover\b').hasMatch(sources), isFalse);
  });

  test('the state backgrounds are no argument, only getters worked out from the solids', () {
    expect(RegExp(r'Color\? status(OkBg|FailBg|WarnBg|WarnBgSoft)\b').hasMatch(sources), isFalse);
    expect(sources, contains('Color get statusOkBg'));
  });
}
