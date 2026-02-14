import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'screens/splash_screen.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';
import 'services/supabase_service.dart';
import 'providers/service_provider.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Inicializar Supabase
  try {
    await Supabase.initialize(
      url: 'https://vaqekzmmxftyedvpxlhw.supabase.co',
      anonKey:
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhcWVrem1teGZ0eWVkdnB4bGh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDMyNzk5NDcsImV4cCI6MTg2MDk0Nzk0N30.kHqYDM5TfbN1b_oMg7gY7_UeY8CG1VqJBawgEJBkeFE',
    );
    print('✅ Supabase initialized');
  } catch (e) {
    print('❌ Supabase init error: $e');
  }

  runApp(const ProviderScope(child: TanguitoApp()));
}

class TanguitoApp extends ConsumerWidget {
  const TanguitoApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authStateProvider);

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Tanguito',
      theme: ThemeData(
        useMaterial3: true,
        brightness: Brightness.dark,
        primaryColor: const Color(0xFFFF1493),
        scaffoldBackgroundColor: const Color(0xFF1a1a2e),
      ),
      home: authState.when(
        data: (state) {
          if (state.session != null) {
            return HomeScreen(userId: state.session!.user.id);
          }
          return const LoginScreen();
        },
        loading: () => const SplashScreen(),
        error: (error, stack) {
          print('Auth error: $error');
          return const LoginScreen();
        },
      ),
    );
  }
}
