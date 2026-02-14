import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/database_provider.dart';
import '../services/database_service.dart';
import '../models/interaction.dart';
import '../widgets/profile_card.dart';

class SwipeScreen extends ConsumerStatefulWidget {
  final String userId;
  final String seekingGender;

  const SwipeScreen({
    Key? key,
    required this.userId,
    required this.seekingGender,
  }) : super(key: key);

  @override
  ConsumerState<SwipeScreen> createState() => _SwipeScreenState();
}

class _SwipeScreenState extends ConsumerState<SwipeScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final profilesAsync = ref.watch(discoveryProfilesProvider(
      DiscoveryParams(
        userId: widget.userId,
        seekingGender: widget.seekingGender,
      ),
    ));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Descubre'),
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
        child: profilesAsync.when(
          data: (profiles) {
            if (profiles.isEmpty) {
              return const Center(
                child: Text(
                  'No hay más perfiles',
                  style: TextStyle(color: Colors.white70),
                ),
              );
            }

            final profile = profiles[_currentIndex];

            return Padding(
              padding: const EdgeInsets.all(16.0),
              child: ProfileCard(
                profile: profile,
                onLike: () async {
                  final databaseService = ref.read(databaseServiceProvider);
                  await databaseService.createInteraction(
                    userId: widget.userId,
                    targetUserId: profile.userId,
                    type: InteractionType.like,
                  );

                  setState(() {
                    if (_currentIndex < profiles.length - 1) {
                      _currentIndex++;
                    }
                  });
                },
                onPass: () {
                  final databaseService = ref.read(databaseServiceProvider);
                  databaseService.createInteraction(
                    userId: widget.userId,
                    targetUserId: profile.userId,
                    type: InteractionType.skip,
                  );

                  setState(() {
                    if (_currentIndex < profiles.length - 1) {
                      _currentIndex++;
                    }
                  });
                },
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
