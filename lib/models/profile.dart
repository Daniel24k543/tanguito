class UserProfile {
  final String id;
  final String userId;
  final String name;
  final int age;
  final String bio;
  final List<String> photos;
  final String location;
  final String gender;
  final String seekingGender;
  final List<String> interests;
  final DateTime createdAt;
  final DateTime updatedAt;

  UserProfile({
    required this.id,
    required this.userId,
    required this.name,
    required this.age,
    required this.bio,
    required this.photos,
    required this.location,
    required this.gender,
    required this.seekingGender,
    required this.interests,
    required this.createdAt,
    required this.updatedAt,
  });

  factory UserProfile.fromJson(Map<String, dynamic> json) {
    return UserProfile(
      id: json['id'] as String,
      userId: json['user_id'] as String,
      name: json['name'] as String,
      age: json['age'] as int,
      bio: json['bio'] as String,
      photos: List<String>.from(json['photos'] as List? ?? []),
      location: json['location'] as String,
      gender: json['gender'] as String,
      seekingGender: json['seeking_gender'] as String,
      interests: List<String>.from(json['interests'] as List? ?? []),
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: DateTime.parse(json['updated_at'] as String),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'user_id': userId,
        'name': name,
        'age': age,
        'bio': bio,
        'photos': photos,
        'location': location,
        'gender': gender,
        'seeking_gender': seekingGender,
        'interests': interests,
        'created_at': createdAt.toIso8601String(),
        'updated_at': updatedAt.toIso8601String(),
      };

  UserProfile copyWith({
    String? id,
    String? userId,
    String? name,
    int? age,
    String? bio,
    List<String>? photos,
    String? location,
    String? gender,
    String? seekingGender,
    List<String>? interests,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) =>
      UserProfile(
        id: id ?? this.id,
        userId: userId ?? this.userId,
        name: name ?? this.name,
        age: age ?? this.age,
        bio: bio ?? this.bio,
        photos: photos ?? this.photos,
        location: location ?? this.location,
        gender: gender ?? this.gender,
        seekingGender: seekingGender ?? this.seekingGender,
        interests: interests ?? this.interests,
        createdAt: createdAt ?? this.createdAt,
        updatedAt: updatedAt ?? this.updatedAt,
      );
}
