class Interaction {
  final String id;
  final String userId;
  final String targetUserId;
  final InteractionType type;
  final DateTime createdAt;

  Interaction({
    required this.id,
    required this.userId,
    required this.targetUserId,
    required this.type,
    required this.createdAt,
  });

  factory Interaction.fromJson(Map<String, dynamic> json) {
    return Interaction(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      targetUserId: json['target_user_id'] as String,
      type: InteractionType.values.firstWhere(
        (e) => e.name == json['type'],
        orElse: () => InteractionType.skip,
      ),
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'user_id': userId,
        'target_user_id': targetUserId,
        'type': type.name,
        'created_at': createdAt.toIso8601String(),
      };
}

enum InteractionType { like, skip, superlike }
