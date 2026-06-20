class User {
  final String id;
  final String username;
  final String realName;
  final String phone;
  final String role;

  User({
    required this.id,
    required this.username,
    required this.realName,
    required this.phone,
    required this.role,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? json['_id'] ?? '',
      username: json['username'] ?? '',
      realName: json['realName'] ?? '',
      phone: json['phone'] ?? '',
      role: json['role'] ?? 'user',
    );
  }
}