import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../models/User.dart';
import '../models/Train.dart';
import '../models/Order.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:3000/api';
  static String? _token;

  static Future<void> initToken() async {
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('token');
  }

  static Future<Map<String, dynamic>> login(String username, String password) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/login'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode({'username': username, 'password': password}),
    );
    final data = json.decode(response.body);
    if (response.statusCode == 200) {
      _token = data['token'];
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('token', _token!);
    }
    return data;
  }

  static Future<Map<String, dynamic>> register(Map<String, String> userData) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/register'),
      headers: {'Content-Type': 'application/json'},
      body: json.encode(userData),
    );
    return json.decode(response.body);
  }

  static Future<List<Train>> searchTrains(String departure, String arrival, String date) async {
    final response = await http.get(
      Uri.parse('$baseUrl/trains/search?departureStation=$departure&arrivalStation=$arrival&date=$date'),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((item) => Train.fromJson(item)).toList();
    }
    return [];
  }

  static Future<Train?> getTrain(String id) async {
    final response = await http.get(Uri.parse('$baseUrl/trains/$id'));
    if (response.statusCode == 200) {
      return Train.fromJson(json.decode(response.body));
    }
    return null;
  }

  static Future<Map<String, dynamic>> createOrder(Map<String, dynamic> orderData) async {
    final response = await http.post(
      Uri.parse('$baseUrl/orders/create'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $_token',
      },
      body: json.encode(orderData),
    );
    return json.decode(response.body);
  }

  static Future<Map<String, dynamic>> payOrder(String orderId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/orders/pay'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $_token',
      },
      body: json.encode({'orderId': orderId}),
    );
    return json.decode(response.body);
  }

  static Future<Map<String, dynamic>> refundOrder(String orderId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/orders/refund'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $_token',
      },
      body: json.encode({'orderId': orderId}),
    );
    return json.decode(response.body);
  }

  static Future<List<Order>> getUserOrders() async {
    final response = await http.get(
      Uri.parse('$baseUrl/orders/user'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((item) => Order.fromJson(item)).toList();
    }
    return [];
  }

  static Future<Order?> getOrder(String id) async {
    final response = await http.get(
      Uri.parse('$baseUrl/orders/$id'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    if (response.statusCode == 200) {
      return Order.fromJson(json.decode(response.body));
    }
    return null;
  }

  static Future<List<User>> getUsers() async {
    final response = await http.get(
      Uri.parse('$baseUrl/admin/users'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((item) => User.fromJson(item)).toList();
    }
    return [];
  }

  static Future<Map<String, dynamic>> createTrain(Map<String, dynamic> trainData) async {
    final response = await http.post(
      Uri.parse('$baseUrl/admin/trains'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $_token',
      },
      body: json.encode(trainData),
    );
    return json.decode(response.body);
  }

  static Future<List<Train>> getAllTrains() async {
    final response = await http.get(
      Uri.parse('$baseUrl/admin/trains'),
      headers: {'Authorization': 'Bearer $_token'},
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((item) => Train.fromJson(item)).toList();
    }
    return [];
  }

  static Future<void> logout() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('token');
  }

  static bool get isLoggedIn => _token != null;
}