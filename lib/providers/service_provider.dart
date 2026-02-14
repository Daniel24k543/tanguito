import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/supabase_service.dart';
import '../services/auth_service.dart';

// Service providers
final supabaseServiceProvider = Provider((ref) {
  return SupabaseService();
});

final authServiceProvider = Provider((ref) {
  final supabaseService = ref.watch(supabaseServiceProvider);
  return AuthService(supabaseService);
});
