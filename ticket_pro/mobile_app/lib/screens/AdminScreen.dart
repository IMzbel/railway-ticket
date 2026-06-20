import 'package:flutter/material.dart';
import '../services/ApiService.dart';
import '../models/User.dart';
import '../models/Train.dart';

class AdminScreen extends StatefulWidget {
  const AdminScreen({super.key});

  @override
  State<AdminScreen> createState() => _AdminScreenState();
}

class _AdminScreenState extends State<AdminScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('运维管理')),
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          TrainManagementScreen(),
          OrderMonitorScreen(),
          UserManagementScreen(),
          SystemConfigScreen(),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.train), label: '车次管理'),
          BottomNavigationBarItem(icon: Icon(Icons.list_alt), label: '订单监控'),
          BottomNavigationBarItem(icon: Icon(Icons.people), label: '用户管理'),
          BottomNavigationBarItem(icon: Icon(Icons.settings), label: '系统配置'),
        ],
      ),
    );
  }
}

class TrainManagementScreen extends StatefulWidget {
  const TrainManagementScreen({super.key});

  @override
  State<TrainManagementScreen> createState() => _TrainManagementScreenState();
}

class _TrainManagementScreenState extends State<TrainManagementScreen> {
  List<Train> _trains = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadTrains();
  }

  Future<void> _loadTrains() async {
    _trains = await ApiService.getAllTrains();
    setState(() => _isLoading = false);
  }

  void _addTrain() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => TrainFormScreen()),
    ).then((_) => _loadTrains());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      floatingActionButton: FloatingActionButton(
        onPressed: _addTrain,
        child: const Icon(Icons.add),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : ListView.builder(
              itemCount: _trains.length,
              itemBuilder: (context, index) {
                final train = _trains[index];
                return Card(
                  child: ListTile(
                    title: Text(train.trainNumber),
                    subtitle: Text('${train.departureStation} -> ${train.arrivalStation}'),
                    trailing: const Icon(Icons.arrow_forward),
                  ),
                );
              },
            ),
    );
  }
}

class TrainFormScreen extends StatefulWidget {
  const TrainFormScreen({super.key});

  @override
  State<TrainFormScreen> createState() => _TrainFormScreenState();
}

class _TrainFormScreenState extends State<TrainFormScreen> {
  final _trainNumberController = TextEditingController();
  final _departureController = TextEditingController();
  final _arrivalController = TextEditingController();

  Future<void> _submit() async {
    final result = await ApiService.createTrain({
      'trainNumber': _trainNumberController.text,
      'trainType': 'G',
      'departureStation': _departureController.text,
      'arrivalStation': _arrivalController.text,
      'departureTime': DateTime.now().toIso8601String(),
      'arrivalTime': DateTime.now().add(const Duration(hours: 2)).toIso8601String(),
      'seatCounts': {'business': 10, 'firstClass': 20, 'secondClass': 50, 'standing': 30},
    });
    if (result['message'] == '车次创建成功') {
      Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('添加车次')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            TextField(controller: _trainNumberController, decoration: const InputDecoration(labelText: '车次编号')),
            TextField(controller: _departureController, decoration: const InputDecoration(labelText: '出发站')),
            TextField(controller: _arrivalController, decoration: const InputDecoration(labelText: '到达站')),
            ElevatedButton(onPressed: _submit, child: const Text('保存')),
          ],
        ),
      ),
    );
  }
}

class OrderMonitorScreen extends StatelessWidget {
  const OrderMonitorScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Center(child: Text('订单监控'));
  }
}

class UserManagementScreen extends StatefulWidget {
  const UserManagementScreen({super.key});

  @override
  State<UserManagementScreen> createState() => _UserManagementScreenState();
}

class _UserManagementScreenState extends State<UserManagementScreen> {
  List<User> _users = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadUsers();
  }

  Future<void> _loadUsers() async {
    _users = await ApiService.getUsers();
    setState(() => _isLoading = false);
  }

  @override
  Widget build(BuildContext context) {
    return _isLoading
        ? const Center(child: CircularProgressIndicator())
        : ListView.builder(
            itemCount: _users.length,
            itemBuilder: (context, index) {
              final user = _users[index];
              return Card(
                child: ListTile(
                  title: Text(user.username),
                  subtitle: Text(user.realName),
                  trailing: Text(user.role),
                ),
              );
            },
          );
  }
}

class SystemConfigScreen extends StatelessWidget {
  const SystemConfigScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Center(child: Text('系统配置'));
  }
}