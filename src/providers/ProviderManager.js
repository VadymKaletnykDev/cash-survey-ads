export class ProviderManager {
  constructor() {
    this.providers = [];
  }

  addProvider(provider) {
    this.providers.push(provider);
  }

  async getAllSurveys(userId) {
    const allSurveys = [];
    
    for (const provider of this.providers) {
      try {
        const surveys = await provider.getAvailableSurveys(userId);
        const surveysWithProvider = surveys.map(survey => ({
          ...survey,
          providerId: provider.name,
          provider: provider
        }));
        allSurveys.push(...surveysWithProvider);
      } catch (error) {
        console.error(`Error fetching surveys from ${provider.name}:`, error);
      }
    }

    return allSurveys.sort((a, b) => b.reward - a.reward);
  }

  getProvider(providerName) {
    return this.providers.find(p => p.name === providerName);
  }
}