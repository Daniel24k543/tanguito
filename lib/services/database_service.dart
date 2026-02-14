import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:logger/logger.dart';
import 'supabase_service.dart';
import '../models/profile.dart';
import '../models/message.dart';
import '../models/interaction.dart';

class DatabaseService {
  final SupabaseService _supabaseService;
  final Logger _logger = Logger();

  DatabaseService(this._supabaseService);

  // ===== PROFILES =====
  Future<List<UserProfile>> getDiscoveryProfiles({
    required String userId,
    required String gender,
    required int ageMin,
    required int ageMax,
  }) async {
    try {
      // Obtener IDs de usuarios que ya interactuaron
      final interacted = await _supabaseService.client
          .from('interactions')
          .select('target_user_id')
          .eq('user_id', userId);

      final interactedIds = interacted.map((e) => e['target_user_id']).toList();

      // Obtener perfiles de interés
      var query = _supabaseService.client
          .from('user_profiles')
          .select()
          .neq('user_id', userId)
          .eq('gender', gender)
          .gte('age', ageMin)
          .lte('age', ageMax);

      if (interactedIds.isNotEmpty) {
        query = query.not('user_id', 'in', '(${interactedIds.join(',')})');
      }

      final data = await query;

      return (data as List)
          .map((json) => UserProfile.fromJson(json))
          .toList();
    } catch (e) {
      _logger.e('❌ Get discovery profiles error: $e');
      return [];
    }
  }

  Future<UserProfile?> getUserProfile(String userId) async {
    try {
      final data = await _supabaseService.client
          .from('user_profiles')
          .select()
          .eq('user_id', userId)
          .single();

      return UserProfile.fromJson(data);
    } catch (e) {
      _logger.e('❌ Get user profile error: $e');
      return null;
    }
  }

  Future<void> updateUserProfile(UserProfile profile) async {
    try {
      await _supabaseService.client
          .from('user_profiles')
          .update(profile.toJson())
          .eq('id', profile.id);

      _logger.i('✅ Profile updated');
    } catch (e) {
      _logger.e('❌ Update profile error: $e');
      rethrow;
    }
  }

  // ===== INTERACTIONS (Likes/Passes) =====
  Future<void> createInteraction({
    required String userId,
    required String targetUserId,
    required InteractionType type,
  }) async {
    try {
      await _supabaseService.client.from('interactions').insert({
        'user_id': userId,
        'target_user_id': targetUserId,
        'type': type.name,
        'created_at': DateTime.now().toIso8601String(),
      });

      // Si es like, crear conversación
      if (type == InteractionType.like) {
        await _createConversationIfMatch(userId, targetUserId);
      }

      _logger.i('✅ Interaction created: ${type.name}');
    } catch (e) {
      _logger.e('❌ Create interaction error: $e');
      rethrow;
    }
  }

  Future<void> _createConversationIfMatch(
    String userId,
    String targetUserId,
  ) async {
    try {
      // Verificar si target también hizo like a este usuario
      final mutual = await _supabaseService.client
          .from('interactions')
          .select()
          .eq('user_id', targetUserId)
          .eq('target_user_id', userId)
          .eq('type', 'like');

      if (mutual.isNotEmpty) {
        // Es un match! Crear conversación
        await _supabaseService.client.from('conversations').insert({
          'user_id_1': userId,
          'user_id_2': targetUserId,
          'created_at': DateTime.now().toIso8601String(),
        });

        _logger.i('🎉 Match! Conversation created');
      }
    } catch (e) {
      _logger.e('❌ Create conversation error: $e');
    }
  }

  // ===== CHAT =====
  Future<List<Conversation>> getConversations(String userId) async {
    try {
      final data = await _supabaseService.client
          .from('conversations')
          .select()
          .or('user_id_1.eq.$userId,user_id_2.eq.$userId')
          .order('last_message_at', ascending: false);

      return (data as List)
          .map((json) => Conversation.fromJson(json))
          .toList();
    } catch (e) {
      _logger.e('❌ Get conversations error: $e');
      return [];
    }
  }

  Stream<List<ChatMessage>> getChatMessagesStream(String conversationId) {
    try {
      return _supabaseService.client
          .from('messages')
          .stream(primaryKey: ['id'])
          .eq('conversation_id', conversationId)
          .order('sent_at')
          .map((data) => (data as List)
              .map((json) => ChatMessage.fromJson(json))
              .toList());
    } catch (e) {
      _logger.e('❌ Get messages stream error: $e');
      return Stream.value([]);
    }
  }

  Future<void> sendMessage({
    required String conversationId,
    required String senderId,
    required String recipientId,
    required String message,
  }) async {
    try {
      await _supabaseService.client.from('messages').insert({
        'conversation_id': conversationId,
        'sender_id': senderId,
        'recipient_id': recipientId,
        'message': message,
        'sent_at': DateTime.now().toIso8601String(),
        'is_read': false,
      });

      _logger.i('✅ Message sent');
    } catch (e) {
      _logger.e('❌ Send message error: $e');
      rethrow;
    }
  }

  // ===== PREMIUM =====
  Stream<bool> getPremiumStatusStream(String userId) {
    try {
      return _supabaseService.client
          .from('profiles')
          .stream(primaryKey: ['id'])
          .eq('id', userId)
          .map((data) {
        final list = data as List;
        return list.isNotEmpty && (list[0]['is_premium'] as bool? ?? false);
      });
    } catch (e) {
      _logger.e('❌ Get premium status stream error: $e');
      return Stream.value(false);
    }
  }

  Future<void> activatePremiumSubscription(String userId) async {
    try {
      await _supabaseService.client
          .from('profiles')
          .update({'is_premium': true})
          .eq('id', userId);

      _logger.i('✅ Premium activated for user: $userId');
    } catch (e) {
      _logger.e('❌ Activate premium error: $e');
      rethrow;
    }
  }
}
