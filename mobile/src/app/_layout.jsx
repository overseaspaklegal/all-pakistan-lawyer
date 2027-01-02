
import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform, useColorScheme } from 'react-native';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { store } from '../store';
import { fetchCurrentSession } from '../features/auth/authSlice';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
SplashScreen.preventAutoHideAsync();

function AuthNavigator() {
  const dispatch = useDispatch();
  const router = useRouter();
  const segments = useSegments();

  const { user, initializing } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    dispatch(fetchCurrentSession());
  }, [dispatch]);

  useEffect(() => {
    if (initializing) return;

    const inTabs = segments[0] === '(tabs)';
    const onLogin = segments[0] === 'login';
    const onPaymentCheckout = segments[0] === 'payment-checkout';

    if (!user && !onLogin) {
      router.replace('/login');
      return;
    }

    if (user && !inTabs && !onPaymentCheckout) {
      router.replace('/(tabs)');
    }
  }, [user, initializing, segments, router]);

  if (initializing) return null;

  return (
    <>
      <AnimatedSplashOverlay />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}


export default function RootLayout() {
  const colorScheme = useColorScheme();
  useEffect(() => {
    NavigationBar.setStyle('light');
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider
        value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
      >
        <StatusBar style="dark" backgroundColor="#ffffff" />
        <AuthNavigator />
      </ThemeProvider>
    </Provider>
  );
}

