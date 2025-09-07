# Survey Providers

This directory contains survey provider implementations for connecting to different survey APIs.

## Adding New Providers

To add a new survey provider:

1. Create a new class that extends `SurveyProvider`
2. Implement the required methods:
   - `getAvailableSurveys(userId)` - Fetch available surveys for a user
   - `startSurvey(surveyId, userId)` - Get survey questions and start session
   - `submitSurveyResponse(surveyId, userId, responses)` - Submit completed survey

## Example Providers

### Toluna Provider
```javascript
export class TolunaProvider extends SurveyProvider {
  constructor(apiKey) {
    super('Toluna', apiKey, 'https://api.toluna.com');
  }
  
  async getAvailableSurveys(userId) {
    const response = await fetch(`${this.baseUrl}/surveys?user=${userId}`, {
      headers: { 'Authorization': `Bearer ${this.apiKey}` }
    });
    return response.json();
  }
}
```

### Cint Provider
```javascript
export class CintProvider extends SurveyProvider {
  constructor(apiKey) {
    super('Cint', apiKey, 'https://api.cint.com');
  }
  
  async getAvailableSurveys(userId) {
    // Implementation for Cint API
  }
}
```

## Provider Manager

Use the ProviderManager to handle multiple providers:

```javascript
import { ProviderManager } from './ProviderManager';
import { TolunaProvider, CintProvider } from './providers';

const manager = new ProviderManager();
manager.addProvider(new TolunaProvider('your-api-key'));
manager.addProvider(new CintProvider('your-api-key'));

const allSurveys = await manager.getAllSurveys(userId);
```