import * as SecureStore from 'expo-secure-store';

export class UserService {
  static async getUser() {
    const userData = await SecureStore.getItemAsync('user');
    return userData ? JSON.parse(userData) : null;
  }

  static async createUser() {
    const user = {
      id: Date.now().toString(),
      balance: 0.00,
      completedSurveys: [],
      disqualifiedSurveys: [],
      createdAt: new Date().toISOString()
    };
    await SecureStore.setItemAsync('user', JSON.stringify(user));
    return user;
  }

  static async updateUserBalance(amount) {
    const user = await this.getUser();
    if (user) {
      user.balance += amount;
      await SecureStore.setItemAsync('user', JSON.stringify(user));
    }
    return user;
  }

  static async addCompletedSurvey(surveyId) {
    const user = await this.getUser();
    if (user) {
      user.completedSurveys.push(surveyId);
      await SecureStore.setItemAsync('user', JSON.stringify(user));
    }
    return user;
  }

  static async addDisqualifiedSurvey(surveyId) {
    const user = await this.getUser();
    if (user) {
      if (!user.disqualifiedSurveys) user.disqualifiedSurveys = [];
      if (!user.disqualifiedSurveys.includes(surveyId)) {
        user.disqualifiedSurveys.push(surveyId);
        await SecureStore.setItemAsync('user', JSON.stringify(user));
      }
    }
    return user;
  }

  static async resetProfile() {
    await SecureStore.deleteItemAsync('user');
    return await this.createUser();
  }
}