import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

class ContactAlertService {
  static const MethodChannel _smsChannel = MethodChannel('com.safelink.women/sms');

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

  static Future<bool> hasSmsPermission() async {
    try {
      final granted = await _smsChannel.invokeMethod<bool>('hasSmsPermission');
      return granted ?? false;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> requestSmsPermission() async {
    try {
      final granted = await _smsChannel.invokeMethod<bool>('requestSmsPermission');
      return granted ?? false;
    } catch (_) {
      return false;
    }
  }

  static Future<bool> sendDirectSms(String phone, String message) async {
    try {
      final ok = await _smsChannel.invokeMethod<bool>('sendDirectSms', {
        'phone': phone,
        'message': message,
      });
      return ok ?? false;
    } catch (_) {
      return false;
    }
  }

  /// Automatically sends a direct SIM SMS from this device to every saved
  /// family/friend emergency contact containing her name, situation & live link.
  static Future<int> sendAutomaticSmsToContacts({
    required List<Map<String, dynamic>> contacts,
    required String womanName,
    required String situation,
    required String trackingUrl,
  }) async {
    if (contacts.isEmpty || trackingUrl.isEmpty) return 0;
    final granted = await hasSmsPermission();
    if (!granted) return 0;

    final message = buildEmergencyAlertMessage(
      womanName: womanName,
      situation: situation,
      trackingUrl: trackingUrl,
    );

    var sentCount = 0;
    for (final c in contacts) {
      final phone = (c['phone'] ?? '').toString().trim();
      if (phone.isEmpty) continue;
      final ok = await sendDirectSms(phone, message);
      if (ok) sentCount++;
    }
    return sentCount;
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

  /// Opens the device SMS app pre-filled to family contacts if direct SIM permission wasn't granted.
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
