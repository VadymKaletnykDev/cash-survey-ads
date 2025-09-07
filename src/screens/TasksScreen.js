import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserService } from '../services/UserService';
import { AyetStudiosProvider } from '../providers/AyetStudiosProvider';
import { PROVIDER_CONFIG } from '../config/providers';

export default function TasksScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning! 👋';
    if (hour < 17) return 'Good afternoon! 👋';
    return 'Good evening! 👋';
  };

  const loadData = async () => {
    let currentUser = await UserService.getUser();
    if (!currentUser) {
      currentUser = await UserService.createUser();
    }
    setUser(currentUser);
    
    // Get tasks from AyeT Studios
    const ayetProvider = new AyetStudiosProvider(
      PROVIDER_CONFIG.AYET_STUDIOS.ADSLOT_ID,
      PROVIDER_CONFIG.AYET_STUDIOS.API_KEY
    );
    const ayetTasks = await ayetProvider.getAvailableTasks(currentUser.id);
    
    // Mock tasks data
    const mockTasks = [
      {
        id: '1',
        title: 'Download & Try App',
        description: 'Install and use app for 3 minutes',
        reward: 1.25,
        estimatedTime: 5,
        provider: 'BitLabs',
        type: 'app-install'
      },
      {
        id: '2',
        title: 'Watch Video Ad',
        description: 'Watch a 30-second advertisement',
        reward: 0.15,
        estimatedTime: 1,
        provider: 'AdGate',
        type: 'video'
      },
      {
        id: '3',
        title: 'Sign Up Offer',
        description: 'Create account on partner site',
        reward: 3.50,
        estimatedTime: 8,
        provider: 'RevU',
        type: 'signup'
      },
      {
        id: '4',
        title: 'Game Challenge',
        description: 'Reach level 10 in mobile game',
        reward: 5.00,
        estimatedTime: 30,
        provider: 'Torox',
        type: 'game'
      }
    ];
    const allTasks = [...ayetTasks, ...mockTasks];
    setTasks(allTasks);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getTaskIcon = (type) => {
    switch (type) {
      case 'app-install': return 'download';
      case 'video': return 'play-circle';
      case 'signup': return 'person-add';
      case 'game': return 'game-controller';
      default: return 'checkmark-circle';
    }
  };

  const renderTask = ({ item }) => (
    <TouchableOpacity 
      style={styles.taskCard}
      activeOpacity={0.8}
    >
      <View style={styles.cardContent}>
        <View style={styles.taskHeader}>
          <View style={styles.iconContainer}>
            <Ionicons name={getTaskIcon(item.type)} size={24} color="#00C851" />
          </View>
          <View style={styles.titleContainer}>
            <Text style={styles.taskTitle}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
            <Text style={styles.provider}>via {item.provider}</Text>
          </View>
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardAmount}>${item.reward.toFixed(2)}</Text>
            <Text style={styles.rewardLabel}>Earn</Text>
          </View>
        </View>
        
        <View style={styles.taskFooter}>
          <View style={styles.timeContainer}>
            <Ionicons name="time" size={14} color="#8E8E93" />
            <Text style={styles.time}>{item.estimatedTime} min</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.headerTitle}>Available Tasks</Text>
        </View>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Your Balance</Text>
          <Text style={styles.balance}>${(user?.balance || 0).toFixed(2)}</Text>
        </View>
      </View>
      
      <FlatList
        data={tasks}
        renderItem={renderTask}
        keyExtractor={item => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-end',
    padding: 24, 
    paddingTop: 90,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  greeting: { fontSize: 16, color: '#8E8E93', marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#1C1C1E' },
  balanceContainer: { alignItems: 'flex-end' },
  balanceLabel: { fontSize: 14, color: '#8E8E93', marginBottom: 2 },
  balance: { fontSize: 24, fontWeight: '700', color: '#00C851' },
  list: { padding: 20, paddingBottom: 100 },
  taskCard: { 
    backgroundColor: '#FFFFFF', 
    marginBottom: 16, 
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3
  },
  cardContent: { padding: 20 },
  taskHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  iconContainer: { 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    backgroundColor: '#F0FDF4', 
    justifyContent: 'center', 
    alignItems: 'center',
    marginRight: 12
  },
  titleContainer: { flex: 1, marginRight: 16 },
  taskTitle: { fontSize: 18, fontWeight: '600', color: '#1C1C1E', marginBottom: 4 },
  description: { fontSize: 14, color: '#8E8E93', lineHeight: 20, marginBottom: 4 },
  provider: { fontSize: 12, color: '#00C851', fontWeight: '500' },
  rewardContainer: { alignItems: 'center', backgroundColor: '#F0FDF4', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  rewardAmount: { fontSize: 20, fontWeight: '700', color: '#00C851' },
  rewardLabel: { fontSize: 12, color: '#00C851', marginTop: 2 },
  taskFooter: { flexDirection: 'row', justifyContent: 'flex-start' },
  timeContainer: { flexDirection: 'row', alignItems: 'center' },
  time: { fontSize: 12, color: '#8E8E93', marginLeft: 4, fontWeight: '500' }
});