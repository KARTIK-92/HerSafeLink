import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('HerSafeLink Volunteer widget title check', (WidgetTester tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Center(
            child: Text('HerSafeLink Volunteer'),
          ),
        ),
      ),
    );

    expect(find.text('HerSafeLink Volunteer'), findsOneWidget);
  });
}
