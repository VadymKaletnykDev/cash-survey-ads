// Provider Configuration
// Replace with your actual API credentials

// Debug environment variables
console.log('Environment variables:', {
  ADSLOT_ID: process.env.EXPO_PUBLIC_AYET_ADSLOT_ID,
  API_KEY: process.env.EXPO_PUBLIC_AYET_API_KEY ? 'SET' : 'NOT SET',
  SANDBOX_MODE: process.env.EXPO_PUBLIC_AYET_SANDBOX_MODE
});

export const PROVIDER_CONFIG = {
  AYET_STUDIOS: {
    ADSLOT_ID: process.env.EXPO_PUBLIC_AYET_ADSLOT_ID || '22731',
    API_KEY: process.env.EXPO_PUBLIC_AYET_API_KEY || 'YOUR_API_KEY',
    SANDBOX_MODE: process.env.EXPO_PUBLIC_AYET_SANDBOX_MODE === 'true',
  },
  
  // Add other providers here
  POLLFISH: {
    API_KEY: 'YOUR_POLLFISH_API_KEY'
  },
  
  BITLABS: {
    API_KEY: 'YOUR_BITLABS_API_KEY'
  },
  
  CPX_RESEARCH: {
    API_KEY: 'YOUR_CPX_API_KEY'
  }
};

// Provider setup instructions
export const SETUP_INSTRUCTIONS = {
  AYET_STUDIOS: `
    1. Copy .env.example to .env
    2. Update .env with your actual AyeT Studios credentials
    3. Set callback URL in AyeT Studios dashboard to your webhook URL
    4. Create app-ads.txt file and host it on a domain
    5. Update AyeT Studios dashboard with your domain
  `,
  
  SETUP_NOTES: `
    - Offerwall API: No API key needed, uses adslot ID only
    - Static API: Requires API key approval from account manager
    - Surveywall API: Uses adslot ID, no API key needed
    - Test with small adslot first before scaling
  `
};