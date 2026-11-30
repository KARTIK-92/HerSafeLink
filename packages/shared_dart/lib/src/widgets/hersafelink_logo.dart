import 'package:flutter/material.dart';

/// Official raster brand icon widget for HerSafeLink mobile applications.
/// Renders the bundled `assets/images/app_logo.png` per app (pink Women icon
/// for `mobile_women`, purple Volunteer icon for `mobile_volunteer`).
class HerSafeLinkLogo extends StatelessWidget {
  final double size;
  final double borderRadius;
  final bool showShadow;
  final Color accentColor;
  final String assetPath;

  const HerSafeLinkLogo({
    super.key,
    this.size = 64,
    this.borderRadius = 18,
    this.showShadow = true,
    this.accentColor = const Color(0xFFF5187E),
    this.assetPath = 'assets/images/app_logo.png',
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(borderRadius),
        boxShadow: showShadow
            ? [
                BoxShadow(
                  color: const Color(0xFF2B084D).withOpacity(0.18),
                  blurRadius: size * 0.24,
                  offset: Offset(0, size * 0.08),
                ),
              ]
            : null,
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(borderRadius),
        child: Image.asset(
          assetPath,
          width: size,
          height: size,
          fit: BoxFit.cover,
          errorBuilder: (_, __, ___) => Container(
            color: const Color(0xFF2B084D),
            alignment: Alignment.center,
            child: Icon(Icons.shield_rounded, color: accentColor, size: size * 0.55),
          ),
        ),
      ),
    );
  }
}
