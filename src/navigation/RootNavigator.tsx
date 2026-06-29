import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import TabNavigator from './TabNavigator';

type AppPhase = 'splash' | 'onboarding' | 'main';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const [phase, setPhase] = useState<AppPhase>('splash');

  // 스플래시는 NavigationContainer 밖에서 렌더 (네비게이션 불필요)
  if (phase === 'splash') {
    return <SplashScreen onFinish={() => setPhase('onboarding')} />;
  }

  // 온보딩 + 메인은 하나의 NavigationContainer 안에서 관리
  return (
    <NavigationContainer>
      {phase === 'onboarding' ? (
        <OnboardingScreen onComplete={() => setPhase('main')} />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Tabs" component={TabNavigator} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
