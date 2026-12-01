import 'package:url_launcher/url_launcher.dart';

class ContactAlertService {
  static String buildEmergencyAlertMessage({
    required String womanName,
    required String situation,
    required String trackingUrl,
  }) {
    final safeName = womanName.trim().isEmpty ? 'HerSafeLink Member' : womanName.trim();
    final safeSituation = situation.trim().isEmpty
        ? 'Immediate Distress SOS - Needs Help Now'
        : situation.trim();
    return 'URGENT SOS - HerSafeLink:\n'
        '$safeName has triggered an emergency SOS alert and needs immediate help!\n'
        'Situation: $safeSituation\n'
        'Track live location: $trackingUrl';
  }

  static String _cleanWhatsAppDigits(String phone) {
    final digits = phone.replaceAll(RegExp(r'\D'), '');
    if (digits.length == 10) return '91$digits';
    return digits;
  }

  /// Opens WhatsApp pre-filled with her name, situation & live tracking link.
  static Future<bool> openWhatsAppAlert({
    String? phone,
    required String womanName,
    required String situation,
    required String trackingUrl,
  }) async {
    final msg = buildEmergencyAlertMessage(
      womanName: womanName,
      situation: situation,
      trackingUrl: trackingUrl,
    );
    final encoded = Uri.encodeComponent(msg);

    final digits = phone != null && phone.isNotEmpty ? _cleanWhatsAppDigits(phone) : '';
    final targets = <Uri>[
      if (digits.isNotEmpty) Uri.parse('https://wa.me/$digits?text=$encoded'),
      Uri.parse('whatsapp://send?text=$encoded'),
      Uri.parse('https://wa.me/?text=$encoded'),
    ];

    for (final uri in targets) {
      try {
        if (await launchUrl(uri, mode: LaunchMode.externalApplication)) {
          return true;
        }
      } catch (_) {}
    }
    return false;
  }

  /// Opens the device SMS composer pre-filled to family contacts.
  static Future<bool> openSmsComposerAlert({
    required List<String> phones,
    required String womanName,
    required String situation,
    required String trackingUrl,
  }) async {
    final msg = buildEmergencyAlertMessage(
      womanName: womanName,
      situation: situation,
      trackingUrl: trackingUrl,
    );
    final recipientStr = phones.where((p) => p.trim().isNotEmpty).join(',');
    final uri = Uri(
      scheme: 'sms',
      path: recipientStr,
      queryParameters: {'body': msg},
    );
    try {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    } catch (_) {
      return false;
    }
  }
}
