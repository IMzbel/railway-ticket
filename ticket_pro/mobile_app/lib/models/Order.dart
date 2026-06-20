class Order {
  final String id;
  final String orderNo;
  final String trainId;
  final String trainNumber;
  final String departureStation;
  final String arrivalStation;
  final String seatType;
  final String seatNumber;
  final String passengerName;
  final String passengerIdCard;
  final double price;
  final String status;
  final DateTime createdAt;
  final DateTime? payTime;
  final double? refundAmount;

  Order({
    required this.id,
    required this.orderNo,
    required this.trainId,
    required this.trainNumber,
    required this.departureStation,
    required this.arrivalStation,
    required this.seatType,
    required this.seatNumber,
    required this.passengerName,
    required this.passengerIdCard,
    required this.price,
    required this.status,
    required this.createdAt,
    this.payTime,
    this.refundAmount,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    var train = json['trainId'] is Map ? json['trainId'] : {};
    return Order(
      id: json['_id'] ?? '',
      orderNo: json['orderNo'] ?? '',
      trainId: json['trainId'] is String ? json['trainId'] : (train['_id'] ?? ''),
      trainNumber: train['trainNumber'] ?? '',
      departureStation: train['departureStation'] ?? '',
      arrivalStation: train['arrivalStation'] ?? '',
      seatType: json['seatType'] ?? '',
      seatNumber: json['seatNumber'] ?? '',
      passengerName: json['passengerInfo']?['name'] ?? '',
      passengerIdCard: json['passengerInfo']?['idCard'] ?? '',
      price: (json['price'] as num?)?.toDouble() ?? 0.0,
      status: json['status'] ?? 'pending',
      createdAt: DateTime.parse(json['createdAt'] ?? DateTime.now().toIso8601String()),
      payTime: json['payTime'] != null ? DateTime.parse(json['payTime']) : null,
      refundAmount: (json['refundAmount'] as num?)?.toDouble(),
    );
  }

  String get statusText {
    switch (status) {
      case 'pending':
        return '待支付';
      case 'paid':
        return '已支付';
      case 'completed':
        return '已完成';
      case 'refunded':
        return '已退票';
      case 'cancelled':
        return '已取消';
      default:
        return status;
    }
  }

  String get seatTypeText {
    switch (seatType) {
      case 'business':
        return '商务座';
      case 'firstClass':
        return '一等座';
      case 'secondClass':
        return '二等座';
      case 'standing':
        return '无座';
      default:
        return seatType;
    }
  }
}