import 'package:flutter/material.dart';
import './screens/LoginScreen.dart';
import './screens/TrainSearchScreen.dart';
import './screens/OrdersScreen.dart';
import './screens/ProfileScreen.dart';
import './screens/AdminScreen.dart';
import './services/ApiService.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await ApiService.initToken();
  runApp(const MyApp());
}

class MyApp extends StatefulWidget {
  const MyApp({super.key});

  @override
  State<MyApp> createState() => _MyAppState();
}

class _MyAppState extends State<MyApp> {
  String? _userRole;
  bool _isLoggedIn = false;

  void _handleLogin(String role) {
    setState(() {
      _userRole = role;
      _isLoggedIn = true;
    });
  }

  void _handleLogout() {
    setState(() {
      _userRole = null;
      _isLoggedIn = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '高铁票务',
      theme: ThemeData(primarySwatch: Colors.blue),
      home: _isLoggedIn
          ? (_userRole == 'admin' || _userRole == 'operator')
              ? const AdminScreen()
              : const UserHomeScreen()
          : LoginScreen(onLogin: _handleLogin),
      routes: {
        '/orders': (context) => const OrdersScreen(),
      },
    );
  }
}

class UserHomeScreen extends StatefulWidget {
  const UserHomeScreen({super.key});

  @override
  State<UserHomeScreen> createState() => _UserHomeScreenState();
}

class _UserHomeScreenState extends State<UserHomeScreen> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(
        index: _currentIndex,
        children: const [
          TrainSearchScreen(),
          OrdersScreen(),
          ProfileScreen(onLogout: () {}),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.search), label: '查询'),
          BottomNavigationBarItem(icon: Icon(Icons.list), label: '订单'),
          BottomNavigationBarItem(icon: Icon(Icons.person), label: '我的'),
        ],
      ),
    );
  }
}