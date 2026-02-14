import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'service_provider.dart';
import '../models/user.dart';

// Auth state provider
final authStateProvider = StreamProvider<AuthState>((ref) {
  final supabaseService = ref.watch(supabaseServiceProvider);
  return supabaseService.authStateChanges();
});

// Current user provider
final currentUserProvider = FutureProvider<TanguitoUser?>((ref) async {
  final authService = ref.watch(authServiceProvider);
  return await authService.getCurrentUser();
});

// Auth loading state
final authLoadingProvider = StateProvider<bool>((ref) => false);

// Sign up
final signUpProvider = FutureProvider.family<TanguitoUser, SignUpParams>(
  (ref, params) async {
    final authService = ref.watch(authServiceProvider);
    return await authService.signUpWithEmail(
      email: params.email,
      password: params.password,
      fullName: params.fullName,
      dniNumber: params.dniNumber,
    );
  },
);

// Sign in
final signInProvider = FutureProvider.family<TanguitoUser, SignInParams>(
  (ref, params) async {
    final authService = ref.watch(authServiceProvider);
    return await authService.signInWithEmail(
      email: params.email,
      password: params.password,
    );
  },
);

// Google sign in
final googleSignInProvider = FutureProvider<TanguitoUser?>((ref) async {
  final authService = ref.watch(authServiceProvider);
  try {
    return await authService.signInWithGoogle();
  } catch (e) {
    return null;
  }
});

// Classes for parameters
class SignUpParams {
  final String email;
  final String password;
  final String fullName;
  final String dniNumber;

  SignUpParams({
    required this.email,
    required this.password,
    required this.fullName,
    required this.dniNumber,
  });
}

class SignInParams {
  final String email;
  final String password;

  SignInParams({
    required this.email,
    required this.password,
  });
}
