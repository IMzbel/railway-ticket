import 'package:flutter/material.dart';
import '../services/ApiService.dart';
import '../models/Train.dart';

class BookingScreen extends StatefulWidget {
  final Train train;
  final String seatType;

  const BookingScreen({super.key, required this.train, required this.seatType});

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  final _nameController = TextEditingController();
  final _idCardController = TextEditingController();
  final _phoneController = TextEditingController();
  bool _isLoading = false;

  Future<void> _submitBooking() async {
    if (_nameController.text.isEmpty || _idCardController.text.isEmpty || _phoneController.text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('请填写完整信息')));
      return;
    }

    setState(() => _isLoading = true);

    final result = await ApiService.createOrder({
      'trainId': widget.train.id,
      'seatType': widget.seatType,
      'seatNumber': '',
      'passengerInfo': {
        'name': _nameController.text,
        'idCard': _idCardController.text,
        'phone': _phoneController.text,
      },
    });

    setState(() => _isLoading = false);

    if (result['message'] == '订单创建成功') {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('订单创建成功')));
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (context) => PaymentScreen(orderId: result['order']['_id']),
        ),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(result['message'] ?? '预订失败')),
      );
    }
  }

  String _getSeatTypeName() {
    switch (widget.seatType) {
      case 'business': return '商务座';
      case 'firstClass': return '一等座';
      case 'secondClass': return '二等座';
      case 'standing': return '无座';
      default: return widget.seatType;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('预订车票')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    Text(widget.train.trainNumber, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Text(widget.train.departureStation),
                        const Icon(Icons.arrow_right),
                        Text(widget.train.arrivalStation),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text('${widget.train.dateText} ${widget.train.departureTimeText} - ${widget.train.arrivalTimeText}'),
                    const SizedBox(height: 8),
                    Text('座位类型: ${_getSeatTypeName()}'),
                    Text('票价: ¥${widget.train.prices[widget.seatType] ?? 0}'),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            const Text('乘客信息', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
            TextField(
              controller: _nameController,
              decoration: const InputDecoration(labelText: '姓名'),
            ),
            TextField(
              controller: _idCardController,
              decoration: const InputDecoration(labelText: '身份证号'),
            ),
            TextField(
              controller: _phoneController,
              decoration: const InputDecoration(labelText: '手机号'),
            ),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: _isLoading ? null : _submitBooking,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 64),
                backgroundColor: Colors.blueAccent,
              ),
              child: _isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('确认预订', style: TextStyle(fontSize: 18)),
            ),
          ],
        ),
      ),
    );
  }
}

class PaymentScreen extends StatefulWidget {
  final String orderId;

  const PaymentScreen({super.key, required this.orderId});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  bool _isLoading = false;

  Future<void> _pay() async {
    setState(() => _isLoading = true);
    final result = await ApiService.payOrder(widget.orderId);
    setState(() => _isLoading = false);

    if (result['message'] == '支付成功') {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('支付成功')));
      Navigator.pushNamed(context, '/orders');
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(result['message'] ?? '支付失败')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('在线支付')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.payment, size: 80, color: Colors.blueAccent),
            const SizedBox(height: 24),
            const Text('确认支付', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold)),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: _isLoading ? null : _pay,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 64),
                backgroundColor: Colors.green,
              ),
              child: _isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('确认支付', style: TextStyle(fontSize: 18)),
            ),
            const SizedBox(height: 16),
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('取消'),
            ),
          ],
        ),
      ),
    );
  }
}