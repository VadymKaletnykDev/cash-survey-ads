import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MockSurveyProvider } from '../providers/SurveyProvider';
import { AyetStudiosProvider } from '../providers/AyetStudiosProvider';
import { PROVIDER_CONFIG } from '../config/providers';
import { UserService } from '../services/UserService';

export default function HomeScreen({ navigation }) {
  const [surveys, setSurveys] = useState([]);
  const [user, setUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const ayetProvider = new AyetStudiosProvider(
    PROVIDER_CONFIG.AYET_STUDIOS.ADSLOT_ID,
    PROVIDER_CONFIG.AYET_STUDIOS.API_KEY,
    PROVIDER_CONFIG.AYET_STUDIOS.SANDBOX_MODE
  );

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
    console.log('=== LOADING SURVEY DATA ===');
    let currentUser = await UserService.getUser();
    if (!currentUser) {
      currentUser = await UserService.createUser();
    }
    console.log('Current user:', currentUser.id);
    console.log('Completed surveys:', currentUser.completedSurveys);
    console.log('Disqualified surveys:', currentUser.disqualifiedSurveys || []);
    setUser(currentUser);
    
    console.log('Fetching AyeT Studios surveys...');
    const ayetSurveys = await ayetProvider.getAvailableSurveys(currentUser.id);
    console.log('AyeT Studios surveys received:', ayetSurveys.length, ayetSurveys);
    
    const allSurveys = [...ayetSurveys];
    console.log('All surveys before filtering:', allSurveys.length, allSurveys.map(s => s.title));
    
    // Filter out completed and disqualified surveys
    const disqualifiedSurveys = currentUser.disqualifiedSurveys || [];
    const filteredSurveys = allSurveys.filter(s => 
      !currentUser.completedSurveys.includes(s.id) && 
      !disqualifiedSurveys.includes(s.id)
    );
    console.log('Filtered surveys (removed completed and disqualified):', filteredSurveys.length, filteredSurveys.map(s => s.title));
    
    setSurveys(filteredSurveys);
    console.log('=== SURVEY LOADING COMPLETE ===');
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const renderSurvey = ({ item }) => (
    <TouchableOpacity 
      style={styles.surveyCard}
      onPress={() => {
        // Route external surveys to WebSurveyScreen
        if (item.provider === 'AyeT Studios' || item.url) {
          navigation.navigate('WebSurvey', { survey: item });
        } else {
          navigation.navigate('Survey', { survey: item });
        }
      }}
      activeOpacity={0.8}
    >
      <View style={styles.cardContent}>
        <View style={styles.surveyHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.surveyTitle}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardAmount}>${item.reward.toFixed(2)}</Text>
            <Text style={styles.rewardLabel}>Earn</Text>
          </View>
        </View>
        
        <View style={styles.surveyFooter}>
          <View style={styles.categoryContainer}>
            <Ionicons name="pricetag" size={14} color="#00C851" />
            <Text style={styles.category}>{item.category}</Text>
          </View>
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
          <Text style={styles.headerTitle}>Available Surveys</Text>
        </View>
        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Your Balance</Text>
          <Text style={styles.balance}>${(user?.balance || 0).toFixed(2)}</Text>
        </View>
      </View>
      
      <FlatList
        data={surveys}
        renderItem={renderSurvey}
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
  surveyCard: { 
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
  surveyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  titleContainer: { flex: 1, marginRight: 16 },
  surveyTitle: { fontSize: 18, fontWeight: '600', color: '#1C1C1E', marginBottom: 6 },
  description: { fontSize: 14, color: '#8E8E93', lineHeight: 20 },
  rewardContainer: { alignItems: 'center', backgroundColor: '#F0FDF4', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  rewardAmount: { fontSize: 20, fontWeight: '700', color: '#00C851' },
  rewardLabel: { fontSize: 12, color: '#00C851', marginTop: 2 },
  surveyFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  categoryContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0FDF4', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  category: { fontSize: 12, fontWeight: '500', color: '#00C851', marginLeft: 4 },
  timeContainer: { flexDirection: 'row', alignItems: 'center' },
  time: { fontSize: 12, color: '#8E8E93', marginLeft: 4, fontWeight: '500' }
});