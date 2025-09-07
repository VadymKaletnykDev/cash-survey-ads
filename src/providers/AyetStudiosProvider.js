import { SurveyProvider } from './SurveyProvider';

export class AyetStudiosProvider extends SurveyProvider {
  constructor(adslotId, apiKey, sandboxMode = false) {
    super('AyeT Studios', apiKey, 'https://www.ayetstudios.com');
    this.adslotId = adslotId;
    this.sandboxMode = sandboxMode;
  }

  async getAvailableSurveys(userId) {
    try {
      console.log('=== AYET STUDIOS API CALL ===');
      // Use sandbox test user ID if in sandbox mode
      const testUserId = this.sandboxMode ? 'test_user_123' : userId;
      console.log('Sandbox mode:', this.sandboxMode);
      console.log('Using user ID:', testUserId);
      
      // Add mobile app parameters as recommended in documentation
      const params = new URLSearchParams({
        external_identifier: testUserId,
        num_surveys: '20',
        targeting: 'ios_phone', // Since we're on mobile
        language: 'en',
        minimum_payout: '0' // Show all surveys regardless of payout
      });
      
      const apiUrl = `${this.baseUrl}/surveys/surveywall_api/${this.adslotId}?${params}`;
      console.log('API URL:', apiUrl);
      
      const response = await fetch(apiUrl);
      console.log('Response status:', response.status);
      
      const data = await response.json();
      console.log('Full API response:', JSON.stringify(data, null, 2));
      
      if (data.status === 'success') {
        const surveys = [];
        
        // Note: AyeT Studios handles profiler automatically when users click survey URLs
        // No need to create separate profiler survey - it's built into their system
        
        // Add regular surveys
        if (data.surveys && data.surveys.length > 0) {
          console.log('Processing', data.surveys.length, 'regular surveys');
          const regularSurveys = data.surveys.map(survey => ({
            id: survey.id.toString(),
            title: `${survey.category.charAt(0).toUpperCase() + survey.category.slice(1)} Survey`,
            description: `Complete this ${survey.loi}-minute survey`,
            reward: parseFloat(survey.cpi),
            estimatedTime: survey.loi,
            category: survey.category,
            provider: 'AyeT Studios',
            type: 'survey',
            url: survey.url,
            remaining_completes: survey.remaining_completes
          }));
          surveys.push(...regularSurveys);
        } else {
          console.log('No regular surveys in response');
        }
        
        console.log('Total AyeT Studios surveys returning:', surveys.length);
        return surveys;
      } else {
        console.log('API response status not success:', data.status);
      }
      return [];
    } catch (error) {
      console.error('AyeT Studios Survey API Error:', error);
      return [];
    }
  }

  async getAvailableTasks(userId) {
    try {
      const response = await fetch(
        `${this.baseUrl}/offers/offerwall_api/${this.adslotId}?external_identifier=${userId}&include_cpe=true&num_offers=20`
      );
      const data = await response.json();
      
      if (data.status === 'success') {
        return data.offers.map(offer => ({
          id: offer.id.toString(),
          title: offer.name,
          description: offer.conversion_instructions_short,
          reward: parseFloat(offer.payout_base),
          estimatedTime: Math.ceil(offer.conversion_time / 60),
          provider: 'AyeT Studios',
          type: this.getTaskType(offer.conversion_type),
          icon: offer.icon,
          tracking_link: offer.tracking_link,
          platform: offer.platform,
          rating: offer.rating,
          screenshots: offer.screenshots || []
        }));
      }
      return [];
    } catch (error) {
      console.error('AyeT Studios Offerwall API Error:', error);
      return [];
    }
  }

  getTaskType(conversionType) {
    switch (conversionType) {
      case 'cpi': return 'app-install';
      case 'cpe': return 'game';
      case 'cpa': return 'signup';
      case 'cpv': return 'video';
      default: return 'task';
    }
  }

  async startSurvey(surveyId, userId) {
    // For AyeT Studios, surveys are started via direct URL
    return {
      message: 'Redirect user to survey URL',
      redirect: true
    };
  }

  async submitSurveyResponse(surveyId, userId, responses) {
    // AyeT Studios handles completion via callbacks
    return { 
      success: true, 
      message: 'Survey completion tracked via callback' 
    };
  }
}