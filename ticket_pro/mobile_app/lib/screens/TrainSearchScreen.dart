import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/ApiService.dart';
import '../models/Train.dart';

class TrainSearchScreen extends StatefulWidget {
  const TrainSearchScreen({super.key});

  @override
  State<TrainSearchScreen> createState() => _TrainSearchScreenState();
}

class _TrainSearchScreenState extends State<TrainSearchScreen> {
  final _departureController = TextEditingController(text: '北京');
  final _arrivalController = TextEditingController(text: '上海');
  DateTime _selectedDate = DateTime.now().add(const Duration(days: 1));
  List<Train> _trains = [];
  bool _isLoading = false;

  Future<void> _searchTrains() async {
    setState(() => _isLoading = true);
    final dateStr = DateFormat('yyyy-MM-dd').format(_selectedDate);
    _trains = await ApiService.searchTrains(
      _departureController.text,
      _arrivalController.text,
      dateStr,
    );
    setState(() => _isLoading = false);
  }

  void _selectDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 30)),
    );
    if (picked != null) {
      setState(() => _selectedDate = picked);
    }
  }

  void _showTrainDetail(Train train) {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => TrainDetailScreen(train: train)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('车次查询')),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _departureController,
                        decoration: const InputDecoration(
                          labelText: '出发站',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    const Icon(Icons.swap_horiz),
                    const SizedBox(width: 16),
                    Expanded(
                      child: TextField(
                        controller: _arrivalController,
                        decoration: const InputDecoration(
                          labelText: '到达站',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: InkWell(
                        onTap: _selectDate,
                        child: InputDecorator(
                          decoration: const InputDecoration(
                            labelText: '出发日期',
                            border: OutlineInputBorder(),
                          ),
                          child: Row(
                            children: [
                              Text(DateFormat('yyyy-MM-dd').format(_selectedDate)),
                              const Spacer(),
                              const Icon(Icons.calendar_today),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 16),
                    ElevatedButton(
                      onPressed: _searchTrains,
                      child: const Text('查询'),
                    ),
                  ],
                ),
              ],
            ),
          ),
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator())
                : ListView.builder(
                    itemCount: _trains.length,
                    itemBuilder: (context, index) {
                      final train = _trains[index];
                      return Card(
                        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        child: ListTile(
                          onTap: () => _showTrainDetail(train),
                          title: Text(train.trainNumber),
                          subtitle: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  Text(train.departureStation, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                  const Spacer(),
                                  Text(train.departureTimeText, style: const TextStyle(fontSize: 18)),
                                ],
                              ),
                              const SizedBox(height: 4),
                              Row(
                                children: [
                                  Text(train.arrivalStation, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                                  const Spacer(),
                                  Text(train.arrivalTimeText, style: const TextStyle(fontSize: 18)),
                                ],
                              ),
                              const SizedBox(height: 4),
                              Text('历时: ${train.durationText}'),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),
        ],
      ),
    );
  }
}

class TrainDetailScreen extends StatefulWidget {
  final Train train;

  const TrainDetailScreen({super.key, required this.train});

  @override
  State<TrainDetailScreen> createState() => _TrainDetailScreenState();
}

class _TrainDetailScreenState extends State<TrainDetailScreen> {
  String? _selectedSeatType;
  String? _selectedSeat;

  void _selectSeatType(String type) {
    setState(() {
      _selectedSeatType = type;
      _selectedSeat = null;
    });
  }

  void _bookTicket() {
    if (_selectedSeatType == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('请选择座位类型')),
      );
      return;
    }
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => BookingScreen(
          train: widget.train,
          seatType: _selectedSeatType!,
        ),
      ),
    );
  }

  String _getSeatTypeName(String type) {
    switch (type) {
      case 'business': return '商务座';
      case 'firstClass': return '一等座';
      case 'secondClass': return '二等座';
      case 'standing': return '无座';
      default: return type;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(widget.train.trainNumber)),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    Row(
                      children: [
                        Expanded(child: Text(widget.train.departureStation, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold))),
                        Text(widget.train.departureTimeText, style: const TextStyle(fontSize: 24)),
                      ],
                    ),
                    const SizedBox(height: 16),
                    const Icon(Icons.arrow_downward),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(child: Text(widget.train.arrivalStation, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold))),
                        Text(widget.train.arrivalTimeText, style: const TextStyle(fontSize: 24)),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text('历时: ${widget.train.durationText}'),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            const Text('选择座位类型:', style: TextStyle(fontSize: 16)),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: [
                for (var type in ['business', 'firstClass', 'secondClass', 'standing'])
                  ElevatedButton(
                    onPressed: widget.train.seatCounts[type] != null && widget.train.seatCounts[type]! > 0
                        ? () => _selectSeatType(type)
                        : null,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: _selectedSeatType == type ? Colors.blueAccent : Colors.grey[200],
                    ),
                    child: Column(
                      children: [
                        Text(_getSeatTypeName(type)),
                        Text('¥${widget.train.prices[type] ?? 0}'),
                        Text('剩${widget.train.seatCounts[type] ?? 0}张'),
                      ],
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 32),
            ElevatedButton(
              onPressed: _bookTicket,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 64),
                backgroundColor: Colors.blueAccent,
              ),
              child: const Text('立即预订', style: TextStyle(fontSize: 18)),
            ),
          ],
        ),
      ),
    );
  }
}