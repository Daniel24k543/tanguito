import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'service_provider.dart';
import '../services/database_service.dart';
import '../models/profile.dart';
import '../models/message.dart';

// Database service provider
final databaseServiceProvider = Provider((ref) {
  final supabaseService = ref.watch(supabaseServiceProvider);
  return DatabaseService(supabaseService);
});

// Discovery profiles
final discoveryProfilesProvider =
    FutureProvider.family<List<UserProfile>, DiscoveryParams>(
  (ref, params) async {
    final databaseService = ref.watch(databaseServiceProvider);
    return await databaseService.getDiscoveryProfiles(
      userId: params.userId,
      gender: params.seekingGender,
      ageMin: params.ageMin,
      ageMax: params.ageMax,
    );
  },
);

// User profile
final userProfileProvider =
    FutureProvider.family<UserProfile?, String>((ref, userId) async {
  final databaseService = ref.watch(databaseServiceProvider);
  return await databaseService.getUserProfile(userId);
});

// Conversations
final conversationsProvider =
    FutureProvider.family<List<Conversation>, String>((ref, userId) async {
  final databaseService = ref.watch(databaseServiceProvider);
  return await databaseService.getConversations(userId);
});

// Chat messages stream
final chatMessagesProvider =
    StreamProvider.family<List<ChatMessage>, String>((ref, conversationId) {
  final databaseService = ref.watch(databaseServiceProvider);
  return databaseService.getChatMessagesStream(conversationId);
});

// Premium status stream
final premiumStatusProvider =
    StreamProvider.family<bool, String>((ref, userId) {
  final databaseService = ref.watch(databaseServiceProvider);
  return databaseService.getPremiumStatusStream(userId);
});

class DiscoveryParams {
  final String userId;
  final String seekingGender;
  final int ageMin;
  final int ageMax;

  DiscoveryParams({
    required this.userId,
    required this.seekingGender,
    this.ageMin = 18,
    this.ageMax = 99,
  });
}
