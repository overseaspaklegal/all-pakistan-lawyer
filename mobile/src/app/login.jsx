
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
        redirectTo: `${process.env.EXPO_PUBLIC_WEBSITE_URL}/reset-password`,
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
    if (loading) return;

    setValidationError('');
    dispatch(clearAuthError());

    const cleanEmail = email.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    if (!password.trim()) {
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

    await dispatch(
      signInLawyer({
        email: cleanEmail,
        password,
      })
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>⚖</Text>
            </View>

            <Text style={styles.title}>Advocate Sign In</Text>

            <Text style={styles.subtitle}>
              Access your profile and manage your directory listing
            </Text>
          </View>

          {(error || validationError) && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {getFriendlyError(validationError || error)}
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
            <Text style={styles.forgotText}>
              {forgotLoading ? 'Sending...' : 'Forgot Password?'}
            </Text>
          </Pressable>

          {forgotMessage !== '' && (
            <Text style={styles.successText}>
              {forgotMessage}
            </Text>
          )}



          <Pressable
            style={[styles.button, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>SIGN IN</Text>
            )}
          </Pressable>

          <Text style={styles.footer}>
            All Pakistan Lawyers
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f2eb',
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e2dc',
    borderRadius: 20,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0f766e18',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logoText: {
    fontSize: 27,
    color: '#0f766e',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#172b42',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
    marginTop: 16,
    letterSpacing: 1,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d7dce0',
    borderRadius: 11,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#172b42',
    backgroundColor: '#fafafa',
  },
  passwordContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d7dce0',
    borderRadius: 11,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fafafa',
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: '#172b42',
  },
  showPassword: {
    color: '#0f766e',
    fontWeight: '600',
    fontSize: 12,
  },
  button: {
    height: 50,
    backgroundColor: '#0f766e',
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 26,
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 12,
  },
  footer: {
    textAlign: 'center',
    marginTop: 24,
    color: '#64748b',
    fontSize: 12,
  },
  forgotButton: {
  alignSelf: 'flex-end',
  marginTop: 12,
},

forgotText: {
  color: '#0f766e',
  fontSize: 12,
  fontWeight: '700',
},

successText: {
  color: '#15803d',
  fontSize: 12,
  marginTop: 10,
},
});
