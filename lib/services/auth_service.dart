import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:logger/logger.dart';
import 'supabase_service.dart';
import '../models/user.dart';

class AuthService {
  final SupabaseService _supabaseService;
  final Logger _logger = Logger();

  AuthService(this._supabaseService);

  // Registrarse con Email
  Future<TanguitoUser> signUpWithEmail({
    required String email,
    required String password,
    required String fullName,
    required String dniNumber,
  }) async {
    try {
      final response = await _supabaseService.client.auth.signUp(
        email: email,
        password: password,
      );

      if (response.user == null) {
        throw Exception('Sign up failed: No user returned');
      }

      // Crear entrada en tabla profiles
      await _supabaseService.client.from('profiles').insert({
        'id': response.user!.id,
        'email': email,
        'full_name': fullName,
        'dni_number': dniNumber,
        'is_premium': false,
        'created_at': DateTime.now().toIso8601String(),
      });

      _logger.i('✅ User registered: ${response.user!.email}');

      return TanguitoUser(
        id: response.user!.id,
        email: response.user!.email!,
        fullName: fullName,
        isPremium: false,
        createdAt: DateTime.now(),
      );
    } catch (e) {
      _logger.e('❌ Sign up error: $e');
      rethrow;
    }
  }

  // Login con Email
  Future<TanguitoUser> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      final response = await _supabaseService.client.auth.signInWithPassword(
        email: email,
        password: password,
      );

      if (response.user == null) {
        throw Exception('Login failed: No user returned');
      }

      // Obtener datos del perfil
      final profileData = await _supabaseService.client
          .from('profiles')
          .select()
          .eq('id', response.user!.id)
          .single();

      _logger.i('✅ User logged in: ${response.user!.email}');

      return TanguitoUser(
        id: response.user!.id,
        email: response.user!.email!,
        fullName: profileData['full_name'],
        isPremium: profileData['is_premium'] ?? false,
        createdAt: DateTime.parse(profileData['created_at']),
      );
    } catch (e) {
      _logger.e('❌ Sign in error: $e');
      rethrow;
    }
  }

  // Login con Google
  Future<TanguitoUser> signInWithGoogle() async {
    try {
      final response = await _supabaseService.client.auth.signInWithOAuth(
        OAuthProvider.google,
        redirectUrl: 'com.tanguito.app://callback',
      );

      if (response.user == null) {
        throw Exception('Google login failed');
      }

      // Verificar si usuario existe en profiles, si no crear
      final exists = await _supabaseService.client
          .from('profiles')
          .select()
          .eq('id', response.user!.id);

      if (exists.isEmpty) {
        await _supabaseService.client.from('profiles').insert({
          'id': response.user!.id,
          'email': response.user!.email,
          'full_name': response.user!.userMetadata?['full_name'],
          'is_premium': false,
          'created_at': DateTime.now().toIso8601String(),
        });
      }

      _logger.i('✅ Google login successful');

      return TanguitoUser(
        id: response.user!.id,
        email: response.user!.email!,
        fullName: response.user!.userMetadata?['full_name'],
        isPremium: false,
        createdAt: DateTime.now(),
      );
    } catch (e) {
      _logger.e('❌ Google login error: $e');
      rethrow;
    }
  }

  // Obtener usuario actual completo
  Future<TanguitoUser?> getCurrentUser() async {
    try {
      final user = _supabaseService.getCurrentUser();
      if (user == null) return null;

      final profileData = await _supabaseService.client
          .from('profiles')
          .select()
          .eq('id', user.id)
          .single();

      return TanguitoUser(
        id: user.id,
        email: user.email!,
        fullName: profileData['full_name'],
        isPremium: profileData['is_premium'] ?? false,
        createdAt: DateTime.parse(profileData['created_at']),
      );
    } catch (e) {
      _logger.e('❌ Get current user error: $e');
      return null;
    }
  }
}
