import 'package:flutter/material.dart';
import '../services/ApiService.dart';
import '../models/Order.dart';

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key});

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  List<Order> _orders = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadOrders();
  }

  Future<void> _loadOrders() async {
    _orders = await ApiService.getUserOrders();
    setState(() => _isLoading = false);
  }

  Future<void> _handleRefund(String orderId) async {
    final confirm = await showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('确认退票'),
        content: const Text('确定要退票吗？退票将收取手续费。'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('取消')),
          TextButton(onPressed: () => Navigator.pop(context, true), child: const Text('确认')),
        ],
      ),
    );

    if (confirm == true) {
      final result = await ApiService.refundOrder(orderId);
      if (result['message'] == '退票成功') {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('退票成功，退款金额: ¥${result['refundAmount']}')),
        );
        await _loadOrders();
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(result['message'] ?? '退票失败')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('我的订单')),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _orders.isEmpty
              ? const Center(child: Text('暂无订单'))
              : ListView.builder(
                  itemCount: _orders.length,
                  itemBuilder: (context, index) {
                    final order = _orders[index];
                    return Card(
                      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Text(order.orderNo),
                                const Spacer(),
                                Text(order.statusText, style: const TextStyle(color: Colors.blueAccent)),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(order.trainNumber),
                            const SizedBox(height: 4),
                            Row(
                              children: [
                                Text(order.departureStation),
                                const Icon(Icons.arrow_right),
                                Text(order.arrivalStation),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text('座位: ${order.seatTypeText} ${order.seatNumber}'),
                            Text('乘客: ${order.passengerName}'),
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                Text('¥${order.price}'),
                                const Spacer(),
                                if (order.status == 'pending')
                                  ElevatedButton(
                                    onPressed: () => Navigator.push(
                                      context,
                                      MaterialPageRoute(
                                        builder: (context) => PaymentScreen(orderId: order.id),
                                      ),
                                    ),
                                    child: const Text('去支付'),
                                  ),
                                if (order.status == 'paid')
                                  ElevatedButton(
                                    onPressed: () => _handleRefund(order.id),
                                    style: ElevatedButton.styleFrom(backgroundColor: Colors.orange),
                                    child: const Text('退票'),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
    );
  }
}