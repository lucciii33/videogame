import React from 'react';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import CaseSelectScreen from '../screens/CaseSelectScreen';
import CaseHubScreen from '../screens/CaseHubScreen';
import InterrogationScreen from '../screens/InterrogationScreen';
import SceneExploreScreen from '../screens/SceneExploreScreen';
import AccusationScreen from '../screens/AccusationScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import AuthScreen from '../screens/AuthScreen';
import SettingsScreen from '../screens/SettingsScreen';
import {useAuth} from '../context/AuthContext';
import {colors} from '../theme';
import {View} from 'react-native';
import {DetectiveLoader} from '../components/Loaders';

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    primary: colors.accent,
  },
};

export default function AppNavigator() {
  const {loading, onboardingSeen, token} = useAuth();

  if (loading) {
    return (
      <View style={{flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center'}}>
        <DetectiveLoader />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{headerShown: false, contentStyle: {backgroundColor: colors.bg}}}>
        {!onboardingSeen ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !token ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen name="CaseSelect" component={CaseSelectScreen} />
            <Stack.Screen name="CaseHub" component={CaseHubScreen} />
            <Stack.Screen name="Interrogation" component={InterrogationScreen} />
            <Stack.Screen name="SceneExplore" component={SceneExploreScreen} />
            <Stack.Screen name="Accusation" component={AccusationScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
