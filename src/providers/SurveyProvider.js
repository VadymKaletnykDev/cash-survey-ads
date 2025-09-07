// Abstract Survey Provider Interface
export class SurveyProvider {
  constructor(name, apiKey, baseUrl) {
    this.name = name;
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async getAvailableSurveys(userId) {
    throw new Error('getAvailableSurveys must be implemented');
  }

  async startSurvey(surveyId, userId) {
    throw new Error('startSurvey must be implemented');
  }

  async submitSurveyResponse(surveyId, userId, responses) {
    throw new Error('submitSurveyResponse must be implemented');
  }
}

// Example Provider Implementation
export class MockSurveyProvider extends SurveyProvider {
  constructor() {
    super('MockProvider', 'mock-key', 'https://api.mock-surveys.com');
  }

  async getAvailableSurveys(userId) {
    console.log('=== MOCK PROVIDER ===');
    console.log('Mock provider called for user:', userId);
    const mockSurveys = [
      {
        id: '1',
        title: 'Consumer Preferences Survey',
        description: 'Share your shopping habits',
        reward: 2.50,
        estimatedTime: 5,
        category: 'Shopping'
      },
      {
        id: '2',
        title: 'Technology Usage Survey',
        description: 'Tell us about your tech preferences',
        reward: 1.80,
        estimatedTime: 3,
        category: 'Technology'
      }
    ];
    console.log('Mock surveys returning:', mockSurveys.length, mockSurveys.map(s => s.title));
    return mockSurveys;
  }

  async startSurvey(surveyId, userId) {
    const surveys = {
      '1': {
        questions: [
          {
            id: 'q1',
            type: 'multiple-choice',
            question: 'How often do you shop online?',
            options: ['Daily', 'Weekly', 'Monthly', 'Rarely']
          },
          {
            id: 'q2',
            type: 'rating',
            question: 'Rate your satisfaction with online shopping',
            scale: 5
          }
        ]
      },
      '2': {
        questions: [
          {
            id: 'q1',
            type: 'multiple-choice',
            question: 'Which device do you use most?',
            options: ['Smartphone', 'Laptop', 'Desktop', 'Tablet']
          }
        ]
      }
    };
    return surveys[surveyId];
  }

  async submitSurveyResponse(surveyId, userId, responses) {
    return { success: true, reward: surveyId === '1' ? 2.50 : 1.80 };
  }
}