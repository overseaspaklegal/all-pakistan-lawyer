
import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { signInLawyer, clearAuthError } from '../features/auth/authSlice';
import { supabase } from '../lib/supabaseClient';

// Frontend-only login attempt protection
let loginAttempts = 0;
let lockedUntil = 0;

const getLockDuration = (attempts) => {
  if (attempts === 3) return 30 * 1000;
  if (attempts <= 5) return 2 * 60 * 1000;
  if (attempts <= 7) return 5 * 60 * 1000;
  return 15 * 60 * 1000;
};

const formatTime = (milliseconds) => {
  const seconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return minutes > 0
    ? `${minutes}m ${remainingSeconds}s`
    : `${remainingSeconds}s`;
};
const getFriendlyError = (error) => {
  const message = String(error || '').toLowerCase();

  if (message.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please try again.';
  }

  if (message.includes('dropped') || message.includes('revoked')) {
    return 'Your account access has been revoked.';
  }

  if (message.includes('network') || message.includes('fetch')) {
    return 'Unable to connect. Please check your internet connection.';
  }

  return error || 'Unable to sign in. Please try again later.';
};

export default function LoginScreen() {
  const dispatch = useDispatch();

  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [remainingTime, setRemainingTime] = useState(0);


  useEffect(() => {
    const updateTimer = () => {
      const remaining = Math.max(0, lockedUntil - Date.now());

      setRemainingTime(remaining);

      if (remaining === 0) {
        lockedUntil = 0;
      }
    };

    updateTimer();

    const timer = setInterval(updateTimer, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');

  const handleForgotPassword = async () => {
    if (forgotLoading || loading) return;

    setForgotMessage('');
    setValidationError('');
    dispatch(clearAuthError());

    const cleanEmail = email.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    try {
      setForgotLoading(true);

      const { error } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        {
          redirectTo: `${process.env.EXPO_PUBLIC_WEBSITE_URL}/password-reset`,
        }
      );

      if (error) throw error;

      setForgotMessage(
        'If an account exists with this email, a password reset link will be sent.'
      );
    } catch (err) {
      setValidationError(
        err.message || 'Unable to send reset email. Please try again.'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (loading || remainingTime > 0) return;

    setValidationError('');
    setForgotMessage('');
    dispatch(clearAuthError());

   const cleanEmail = email.trim();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (!cleanEmail) {
  setValidationError('Email address is required.');
  return;
}

if (cleanEmail.length > 254) {
  setValidationError('Email cannot exceed 254 characters.');
  return;
}

if (!emailRegex.test(cleanEmail)) {
  setValidationError('Please enter a valid email address.');
  return;
}

if (!password) {
  setValidationError('Password is required.');
  return;
}

if (password.length < 8) {
  setValidationError('Password must be at least 8 characters.');
  return;
}

if (password.length > 72) {
  setValidationError('Password cannot exceed 72 characters.');
  return;
}

    try {
      await dispatch(
        signInLawyer({
          email: cleanEmail,
          password,
        })
      ).unwrap();

      // Successful login
      loginAttempts = 0;
      lockedUntil = 0;
      setRemainingTime(0);

    } catch (err) {
      const message = String(
        typeof err === 'string' ? err : err?.message || ''
      ).toLowerCase();

      if (message.includes('invalid login credentials')) {
        loginAttempts += 1;

        if (loginAttempts >= 3) {
          const duration = getLockDuration(loginAttempts);

          lockedUntil = Date.now() + duration;
          setRemainingTime(duration);
        }
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
    >
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: 140 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.topAccent} />

          <View style={styles.header}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>APL</Text>
              <View style={styles.logoRule} />
            </View>

            <Text style={styles.greeting}>Welcome back, Advocate</Text>

          </View>

          <View style={styles.infoBanner}>
            <Text style={styles.infoText}>
              Use the same email and password you created on the{' '}
              <Text style={styles.infoBold}>All Pakistan Lawyers</Text> website
              to access your app account.
            </Text>
          </View>

          {(error || validationError) && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {getFriendlyError(validationError || error)}
              </Text>
            </View>
          )}
          {remainingTime > 0 && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                Too many incorrect login attempts.
                {'\n'}
                Please try again in {formatTime(remainingTime)}.
              </Text>
            </View>
          )}
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="advocate@example.com"
            placeholderTextColor="#929ba3"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            editable={!loading}
          />

          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#929ba3"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              editable={!loading}
            />

            <Pressable
              onPress={() => setShowPassword(!showPassword)}
              disabled={loading}
              hitSlop={8}
            >
              <Text style={styles.showPassword}>
                {showPassword ? 'Hide' : 'Show'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleForgotPassword}
            disabled={loading || forgotLoading}
            style={styles.forgotButton}
          >
            <Text style={styles.infoText}>
              {forgotLoading ? 'Sending...' : 'Forgot Password?'}
            </Text>
          </Pressable>

          {forgotMessage !== '' && (
            <Text style={styles.successText}>{forgotMessage}</Text>
          )}

          <Pressable
            style={[
              styles.button,
              (loading || remainingTime > 0) && styles.disabledButton
            ]}
            onPress={handleSubmit}
            disabled={loading || remainingTime > 0}
          >
            {loading ? (
              <ActivityIndicator color="#f7f4ed" />
            ) : (
              <Text style={styles.buttonText}>SIGN IN</Text>
            )}
          </Pressable>

          <View style={styles.footerDivider} />
          <Text style={styles.footer}>
            All Pakistan Lawyers · 0% Case Fee Commission
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f7f4ed',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e3ddd0',
    borderRadius: 22,
    padding: 24,
    overflow: 'hidden',
    shadowColor: '#142129',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 3,
  },
  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#b47b00',
  },
  header: {
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 18,
    backgroundColor: '#142129',
    borderWidth: 1,
    borderColor: '#b47b0066',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#e2b44f',
  },
  logoRule: {
    width: 26,
    height: 2,
    borderRadius: 999,
    backgroundColor: '#0f766e',
    marginTop: 4,
  },
  greeting: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    color: '#0f766e',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#142129',
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: '#526069',
    textAlign: 'center',
    marginTop: 6,
  },
  infoBanner: {
    backgroundColor: '#f7f4ed',
    borderWidth: 1,
    borderColor: '#dfd8c8',
    borderLeftWidth: 3,
    borderLeftColor: '#0f766e',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 6,
  },
  infoText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#3b4a54',
  },
  infoBold: {
    fontWeight: '700',
    color: '#142129',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#142129',
    marginBottom: 7,
    marginTop: 15,
    letterSpacing: 1,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d7dce0',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#142129',
    backgroundColor: '#fcfbf8',
  },
  passwordContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d7dce0',
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fcfbf8',
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: '#142129',
  },
  showPassword: {
    color: '#0f766e',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 10,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 10,
  },
  forgotText: {
    color: '#b47b00',
    fontSize: 12,
    fontWeight: '700',
  },
  successText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10,
  },
  button: {
    height: 50,
    backgroundColor: '#0f766e',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#f7f4ed',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 4,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 12,
    lineHeight: 17,
  },
  footerDivider: {
    height: 1,
    backgroundColor: '#ece7dc',
    marginTop: 24,
    marginBottom: 14,
  },
  footer: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 12,
    fontWeight: '500',
  },
});
