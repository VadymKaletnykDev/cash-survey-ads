import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { MockSurveyProvider } from '../providers/SurveyProvider';
import { UserService } from '../services/UserService';

export default function SurveyScreen({ route, navigation }) {
  const { survey } = route.params;
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({});
  const provider = new MockSurveyProvider();

  useEffect(() => {
    loadSurvey();
  }, []);

  const loadSurvey = async () => {
    const user = await UserService.getUser();
    const surveyData = await provider.startSurvey(survey.id, user.id);
    setQuestions(surveyData.questions);
  };

  const handleResponse = (questionId, answer) => {
    setResponses(prev => ({ ...prev, [questionId]: answer }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      submitSurvey();
    }
  };

  const submitSurvey = async () => {
    const user = await UserService.getUser();
    const result = await provider.submitSurveyResponse(survey.id, user.id, responses);
    
    if (result.success) {
      await UserService.updateUserBalance(result.reward);
      await UserService.addCompletedSurvey(survey.id);
      
      Alert.alert(
        'Survey Completed! 🎉',
        `You earned $${result.reward.toFixed(2)}!`,
        [{ text: 'Awesome!', onPress: () => navigation.goBack() }]
      );
    }
  };

  const renderQuestion = (question) => {
    switch (question.type) {
      case 'multiple-choice':
        return (
          <View>
            {question.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.option,
                  responses[question.id] === option && styles.selectedOption
                ]}
                onPress={() => handleResponse(question.id, option)}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      
      case 'rating':
        return (
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map(rating => (
              <TouchableOpacity
                key={rating}
                style={[
                  styles.ratingButton,
                  responses[question.id] === rating && styles.selectedRating
                ]}
                onPress={() => handleResponse(question.id, rating)}
              >
                <Text style={styles.ratingText}>{rating}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      
      default:
        return null;
    }
  };

  if (questions.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Loading survey...</Text>
      </View>
    );
  }

  const question = questions[currentQuestion];
  const isAnswered = responses[question.id] !== undefined;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.surveyTitle}>{survey.title}</Text>
        <Text style={styles.progress}>
          {currentQuestion + 1} of {questions.length}
        </Text>
      </View>

      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{question.question}</Text>
        {renderQuestion(question)}
      </View>

      <TouchableOpacity
        style={[styles.nextButton, !isAnswered && styles.disabledButton]}
        onPress={nextQuestion}
        disabled={!isAnswered}
      >
        <Text style={styles.nextButtonText}>
          {currentQuestion === questions.length - 1 ? 'Submit' : 'Next'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { 
    backgroundColor: '#FFFFFF', 
    padding: 24, 
    paddingTop: 90,
    flexDirection: 'row', 
    justifyContent: 'space-between',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5
  },
  surveyTitle: { fontSize: 20, fontWeight: '700', flex: 1, color: '#1C1C1E' },
  progress: { 
    backgroundColor: '#F0FDF4', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20, 
    fontSize: 14, 
    fontWeight: '600', 
    color: '#00C851' 
  },
  questionContainer: { padding: 24 },
  questionText: { 
    fontSize: 22, 
    marginBottom: 32, 
    fontWeight: '600', 
    color: '#1C1C1E', 
    lineHeight: 28 
  },
  option: { 
    backgroundColor: '#FFFFFF', 
    padding: 20, 
    marginBottom: 12, 
    borderRadius: 16, 
    borderWidth: 2, 
    borderColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2
  },
  selectedOption: { 
    borderColor: '#00C851', 
    backgroundColor: '#F0FDF4',
    shadowColor: '#00C851',
    shadowOpacity: 0.2
  },
  optionText: { fontSize: 16, fontWeight: '500', color: '#1C1C1E' },
  ratingContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    paddingHorizontal: 10
  },
  ratingButton: { 
    width: 56, 
    height: 56, 
    borderRadius: 28, 
    backgroundColor: '#FFFFFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: '#E5E5EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  selectedRating: { 
    backgroundColor: '#00C851', 
    borderColor: '#00C851',
    transform: [{ scale: 1.1 }]
  },
  ratingText: { fontSize: 18, fontWeight: '700', color: '#1C1C1E' },
  nextButton: { 
    backgroundColor: '#00C851', 
    margin: 24, 
    padding: 18, 
    borderRadius: 16, 
    alignItems: 'center',
    shadowColor: '#00C851',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  disabledButton: { 
    backgroundColor: '#E5E5EA',
    shadowOpacity: 0
  },
  nextButtonText: { 
    color: '#FFFFFF', 
    fontSize: 18, 
    fontWeight: '700' 
  }
});