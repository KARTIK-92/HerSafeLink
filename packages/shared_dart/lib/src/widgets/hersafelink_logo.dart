import 'package:flutter/material.dart';

/// Minimal geometric brand emblem for HerSafeLink mobile applications.
class HerSafeLinkLogo extends StatelessWidget {
  final double size;
  final double borderRadius;
  final bool showShadow;
  final Color accentColor;

  const HerSafeLinkLogo({
    super.key,
    this.size = 64,
    this.borderRadius = 18,
    this.showShadow = true,
    this.accentColor = const Color(0xFFFB7185),
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: const Color(0xFF0B1221),
        borderRadius: BorderRadius.circular(borderRadius),
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF0B1221), Color(0xFF131F38)],
        ),
        boxShadow: showShadow
            ? [
                BoxShadow(
                  color: const Color(0xFF0B1221).withOpacity(0.22),
                  blurRadius: size * 0.24,
                  offset: Offset(0, size * 0.08),
                ),
              ]
            : null,
      ),
      child: CustomPaint(
        size: Size(size, size),
        painter: _HerSafeLinkLogoPainter(accentColor: accentColor),
      ),
    );
  }
}

class _HerSafeLinkLogoPainter extends CustomPainter {
  final Color accentColor;

  const _HerSafeLinkLogoPainter({required this.accentColor});

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 64.0;

    // 1. White open shield contour (left & top crest)
    final whitePaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.2 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final shieldPath = Path()
      ..moveTo(26.5 * s, 48.0 * s)
      ..cubicTo(19.2 * s, 43.0 * s, 16.5 * s, 35.8 * s, 16.5 * s, 27.5 * s)
      ..lineTo(16.5 * s, 21.5 * s)
      ..lineTo(32.0 * s, 14.5 * s)
      ..lineTo(39.5 * s, 18.0 * s);

    canvas.drawPath(shieldPath, whitePaint);

    // 2. Luminous teal protective right arc
    final tealPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Color(0xFF2DD4BF), Color(0xFF0D9488)],
      ).createShader(Rect.fromLTWH(33 * s, 22 * s, 16 * s, 29 * s))
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.2 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final linkPath = Path()
      ..moveTo(47.5 * s, 22.5 * s)
      ..lineTo(47.5 * s, 28.0 * s)
      ..cubicTo(47.5 * s, 37.5 * s, 42.8 * s, 45.0 * s, 33.8 * s, 50.2 * s);

    canvas.drawPath(linkPath, tealPaint);

    // 3. Soft halo ring + centered beacon dot
    final ringPaint = Paint()
      ..color = accentColor.withOpacity(0.38)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.0 * s;

    canvas.drawCircle(Offset(32.0 * s, 31.5 * s), 8.2 * s, ringPaint);

    final dotPaint = Paint()
      ..color = accentColor
      ..style = PaintingStyle.fill;

    canvas.drawCircle(Offset(32.0 * s, 31.5 * s), 4.0 * s, dotPaint);
  }

  @override
  bool shouldRepaint(covariant _HerSafeLinkLogoPainter oldDelegate) =>
      oldDelegate.accentColor != accentColor;
}
