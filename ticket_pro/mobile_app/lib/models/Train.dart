class Train {
  final String id;
  final String trainNumber;
  final String trainType;
  final String departureStation;
  final String arrivalStation;
  final DateTime departureTime;
  final DateTime arrivalTime;
  final int duration;
  final Map<String, int> seatCounts;
  final Map<String, double> prices;

  Train({
    required this.id,
    required this.trainNumber,
    required this.trainType,
    required this.departureStation,
    required this.arrivalStation,
    required this.departureTime,
    required this.arrivalTime,
    required this.duration,
    required this.seatCounts,
    required this.prices,
  });

  factory Train.fromJson(Map<String, dynamic> json) {
    return Train(
      id: json['_id'] ?? '',
      trainNumber: json['trainNumber'] ?? '',
      trainType: json['trainType'] ?? '',
      departureStation: json['departureStation'] ?? '',
      arrivalStation: json['arrivalStation'] ?? '',
      departureTime: DateTime.parse(json['departureTime'] ?? DateTime.now().toIso8601String()),
      arrivalTime: DateTime.parse(json['arrivalTime'] ?? DateTime.now().toIso8601String()),
      duration: json['duration'] ?? 0,
      seatCounts: Map<String, int>.from(json['seatCounts'] ?? {}),
      prices: (json['prices'] as Map<String, dynamic>?)?.map((key, value) => MapEntry(key, (value as num).toDouble())) ?? {},
    );
  }

  String get durationText {
    final hours = duration ~/ 60;
    final minutes = duration % 60;
    if (hours > 0) {
      return '$hours小时${minutes}分钟';
    }
    return '$minutes分钟';
  }

  String get departureTimeText {
    return '${departureTime.hour.toString().padLeft(2, '0')}:${departureTime.minute.toString().padLeft(2, '0')}';
  }

  String get arrivalTimeText {
    return '${arrivalTime.hour.toString().padLeft(2, '0')}:${arrivalTime.minute.toString().padLeft(2, '0')}';
  }

  String get dateText {
    return '${departureTime.year}-${departureTime.month.toString().padLeft(2, '0')}-${departureTime.day.toString().padLeft(2, '0')}';
  }
}