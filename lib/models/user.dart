class TanguitoUser {
  final String id;
  final String email;
  final String? fullName;
  final String? phone;
  final bool isPremium;
  final DateTime createdAt;

  TanguitoUser({
    required this.id,
    required this.email,
    this.fullName,
    this.phone,
    this.isPremium = false,
    required this.createdAt,
  });

  factory TanguitoUser.fromJson(Map<String, dynamic> json) {
    return TanguitoUser(
      id: json['id'] as String,
      email: json['email'] as String,
      fullName: json['full_name'] as String?,
      phone: json['phone'] as String?,
      isPremium: json['is_premium'] as bool? ?? false,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'email': email,
        'full_name': fullName,
        'phone': phone,
        'is_premium': isPremium,
        'created_at': createdAt.toIso8601String(),
      };

  TanguitoUser copyWith({
    String? id,
    String? email,
    String? fullName,
    String? phone,
    bool? isPremium,
    DateTime? createdAt,
  }) =>
      TanguitoUser(
        id: id ?? this.id,
        email: email ?? this.email,
        fullName: fullName ?? this.fullName,
        phone: phone ?? this.phone,
        isPremium: isPremium ?? this.isPremium,
        createdAt: createdAt ?? this.createdAt,
      );
}
