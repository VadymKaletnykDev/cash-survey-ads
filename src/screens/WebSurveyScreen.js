import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text, SafeAreaView, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { UserService } from '../services/UserService';

export default function WebSurveyScreen({ route, navigation }) {
  const { survey } = route.params;
  const [isDisqualified, setIsDisqualified] = React.useState(false);
  const [hasShownAlert, setHasShownAlert] = React.useState(false);
  const webViewRef = React.useRef(null);

  const handleNavigationStateChange = async (navState) => {
    console.log('WebView navigation:', navState.url);
    
    const url = navState.url.toLowerCase();
    
    // Check for error pages and disqualification patterns
    if ((url.includes('/error') ||
        url.includes('/trafficui/error') ||
        url.includes('disqualified') || 
        url.includes('not-qualified') || 
        url.includes('screenout') || 
        url.includes('terminate') ||
        url.includes('quota-full') ||
        url.includes('/survey/closed') ||
        url.includes('/surveys/end/dq')) && !hasShownAlert) {
      
      console.log('Survey disqualification or error detected');
      setIsDisqualified(true);
      setHasShownAlert(true);
      await UserService.addDisqualifiedSurvey(survey.id);
      
      Alert.alert(
        'Survey Not Available',
        'This survey is not available for you right now. It will be removed from your list.',
        [
          {
            text: 'OK',
            onPress: () => {
              if (navigation.canGoBack && navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate('Surveys');
              }
            }
          }
        ]
      );
      return false;
    }
    
    // Check for completion patterns
    if (url.includes('complete') || url.includes('success') || url.includes('thank')) {
      console.log('Survey completion detected');
      await UserService.addCompletedSurvey(survey.id);
      await UserService.updateUserBalance(survey.reward);
      
      Alert.alert(
        'Survey Completed! 🎉',
        `You earned $${survey.reward.toFixed(2)}!`,
        [
          {
            text: 'Awesome!',
            onPress: () => navigation.goBack()
          }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#1C1C1E" />
        </TouchableOpacity>
        <Text style={styles.title}>{survey.title}</Text>
        <View style={styles.placeholder} />
      </View>
      
      <WebView
        source={{ uri: survey.url }}
        style={styles.webview}
        onNavigationStateChange={handleNavigationStateChange}
        onShouldStartLoadWithRequest={(request) => {
          const url = request.url.toLowerCase();
          
          // Block error pages from loading
          if (url.includes('/error') || url.includes('/trafficui/error')) {
            handleNavigationStateChange({ url: request.url });
            return false;
          }
          
          // Block automatic redirects to new surveys after disqualification
          if (isDisqualified && url.includes('/surveys/surveyredirect/')) {
            console.log('Blocking automatic redirect to second survey');
            return false; // Just block the redirect, let the alert handle navigation
          }
          
          return true;
        }}
        onLoadEnd={() => {
          // Inject JavaScript to monitor for disqualification messages
          const jsCode = `
            (function() {
              const checkForDisqualification = () => {
                const bodyText = document.body.innerText.toLowerCase();
                if (bodyText.includes('sorry') && 
                    (bodyText.includes('looking for specific people') || 
                     bodyText.includes('looking for different people') ||
                     bodyText.includes('not qualified') ||
                     bodyText.includes('does not qualify'))) {
                  window.ReactNativeWebView.postMessage('DISQUALIFIED');
                }
              };
              
              // Check immediately
              checkForDisqualification();
              
              // Check again after a short delay for dynamic content
              setTimeout(checkForDisqualification, 2000);
            })();
          `;
          
          // Only inject if not already disqualified
          if (!isDisqualified) {
            webViewRef.current?.injectJavaScript(jsCode);
          }
        }}
        onMessage={(event) => {
          if (event.nativeEvent.data === 'DISQUALIFIED' && !hasShownAlert) {
            console.log('Disqualification message detected on page');
            setHasShownAlert(true);
            handleNavigationStateChange({ url: 'disqualified://detected' });
          }
        }}
        ref={(ref) => { webViewRef.current = ref; }}
        startInLoadingState={true}
        scalesPageToFit={true}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA'
  },
  backButton: {
    padding: 8
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    flex: 1,
    textAlign: 'center'
  },
  placeholder: {
    width: 40
  },
  webview: {
    flex: 1
  }
});