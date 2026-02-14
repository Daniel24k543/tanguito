import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:logger/logger.dart';

final logger = Logger();

class SupabaseService {
  static final SupabaseService _instance = SupabaseService._internal();

  factory SupabaseService() => _instance;

  SupabaseService._internal();

  late SupabaseClient _client;

  SupabaseClient get client => _client;

  // Credenciales de Supabase (mismo proyecto que React Native)
  static const String supabaseUrl = 'https://vaqekzmmxftyedvpxlhw.supabase.co';
  static const String supabaseAnonKey =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhcWVrem1teGZ0eWVkdnB4bGh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDMyNzk5NDcsImV4cCI6MTg2MDk0Nzk0N30.kHqYDM5TfbN1b_oMg7gY7_UeY8CG1VqJBawgEJBkeFE';

  Future<void> initialize() async {
    try {
      await Supabase.initialize(
        url: supabaseUrl,
        anonKey: supabaseAnonKey,
      );
      _client = Supabase.instance.client;
      logger.i('✅ Supabase initialized');
    } catch (e) {
      logger.e('❌ Supabase initialization error: $e');
      rethrow;
    }
  }

  // Obtener usuario actual
  User? getCurrentUser() => _client.auth.currentUser;

  // Escuchar cambios de autenticación
  Stream<AuthState> authStateChanges() => _client.auth.onAuthStateChange;

  Future<void> signOut() async {
    try {
      await _client.auth.signOut();
      logger.i('✅ User signed out');
    } catch (e) {
      logger.e('❌ Sign out error: $e');
      rethrow;
    }
  }
}
