
import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function PaymentCheckoutScreen() {
  const { checkoutUrl } = useLocalSearchParams();
  const router = useRouter();
  const [paymentStatus, setPaymentStatus] = useState(null);

  const handleNavigation = (navigation) => {
    const url = navigation.url || '';

    if (url.includes('/external/complete')) {
      setPaymentStatus('complete');
    } else if (url.includes('/external/error')) {
      setPaymentStatus('cancelled');
    }
  };

  if (!checkoutUrl || typeof checkoutUrl !== 'string') {
    return (
      <View style={styles.center}>
        <Text>Checkout URL is missing.</Text>

        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  if (paymentStatus) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>
          {paymentStatus === 'complete'
            ? 'Payment Submitted'
            : 'Payment Cancelled'}
        </Text>

        <Text style={styles.message}>
          {paymentStatus === 'complete'
            ? 'Your payment is awaiting server verification. Wallet balance will update after confirmation.'
            : 'Your payment was cancelled. No wallet points have been added.'}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() => router.replace('/(tabs)/wallet')}
        >
          <Text style={styles.buttonText}>Back to Wallet</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: checkoutUrl }}
        javaScriptEnabled
        domStorageEnabled
        onNavigationStateChange={handleNavigation}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#172b42" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f8fafc',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#172b42',
    marginBottom: 12,
  },
  message: {
    fontSize: 15,
    color: '#555',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#172b42',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  backText: {
    color: '#172b42',
    marginTop: 16,
  },
});
