import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../providers/database_provider.dart';
import '../widgets/gradient_button.dart';

class PremiumScreen extends ConsumerWidget {
  final String userId;

  const PremiumScreen({Key? key, required this.userId}) : super(key: key);

  void _openMercadoPago(BuildContext context) async {
    // Link de pago de Mercado Pago (reemplazar con el tuyo)
    const paymentUrl = 'https://mpago.la/2gWQ9Nw';

    if (await canLaunchUrl(Uri.parse(paymentUrl))) {
      await launchUrl(
        Uri.parse(paymentUrl),
        mode: LaunchMode.externalApplication,
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('No se pudo abrir el link')),
      );
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final premiumStatusAsync = ref.watch(premiumStatusProvider(userId));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Tanguito Oro'),
        backgroundColor: const Color(0xFF1a1a2e),
        elevation: 0,
      ),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFF1a1a2e), Color(0xFF16213e)],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: premiumStatusAsync.when(
          data: (isPremium) {
            if (isPremium) {
              return Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(
                      Icons.verified,
                      size: 80,
                      color: Color(0xFFFFD700),
                    ),
                    const SizedBox(height: 24),
                    const Text(
                      '🎉 ¡Eres Premium!',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Padding(
                      padding: EdgeInsets.all(24.0),
                      child: Text(
                        'Disfruta de todas las ventajas:\n\n✨ Perfiles ilimitados\n📸 Fotos HD\n🔔 Notificaciones prioritarias\n💬 Chat sin límite',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          color: Colors.white70,
                          fontSize: 16,
                        ),
                      ),
                    ),
                  ],
                ),
              );
            }

            return SingleChildScrollView(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                children: [
                  // Premium badge
                  Container(
                    width: 120,
                    height: 120,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      gradient: const LinearGradient(
                        colors: [Color(0xFFFFD700), Color(0xFFFFA500)],
                      ),
                    ),
                    child: const Icon(
                      Icons.star,
                      size: 60,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 32),

                  // Title
                  const Text(
                    'Tanguito Oro',
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 28,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    '\$9.99 / mes',
                    style: TextStyle(
                      color: Color(0xFFFFD700),
                      fontSize: 24,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 32),

                  // Features
                  ...[
                    ('✨ Perfiles Ilimitados',
                        'Acceso a todos los perfiles sin límite'),
                    ('📸 Fotos en HD', 'Ve fotos de alta calidad'),
                    ('🔔 Prioridad',
                        'Aparece primero en búsquedas'),
                    ('💬 Chat Premium',
                        'Mensajes más rapidos'),
                    ('🚫 Sin Anuncios', 'Una experiencia limpia'),
                  ].map((feature) {
                    return Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12.0),
                      child: Row(
                        children: [
                          const Icon(
                            Icons.check_circle,
                            color: Color(0xFFFF1493),
                            size: 24,
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  feature.$1,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 14,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                Text(
                                  feature.$2,
                                  style: const TextStyle(
                                    color: Colors.white60,
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),

                  const SizedBox(height: 32),

                  // CTA Button
                  GradientButton(
                    label: 'Activar Tanguito Oro',
                    onPressed: () => _openMercadoPago(context),
                    primaryColor: const Color(0xFFFFD700),
                    secondaryColor: const Color(0xFFFFA500),
                  ),

                  const SizedBox(height: 16),

                  const Text(
                    'Se renueva automáticamente. Cancela cuando quieras.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: Colors.white38,
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            );
          },
          loading: () => const Center(
            child: CircularProgressIndicator(
              valueColor: AlwaysStoppedAnimation<Color>(Color(0xFFFF1493)),
            ),
          ),
          error: (error, stack) => Center(
            child: Text('Error: $error', style: const TextStyle(color: Colors.white)),
          ),
        ),
      ),
    );
  }
}
