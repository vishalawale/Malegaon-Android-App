
import React, {useState} from 'react';

import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
} from 'lucide-react-native';

import {useAuthStore} from '@features/auth/store/useAuthStore';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<
    'email' | 'password' | null
  >(null);

  const {
    login,
    isLoading,
    errorMessage,
    clearError,
  } = useAuthStore();

  const handleLogin = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      return;
    }

    await login({
      email: trimmedEmail,
      password,
    });
  };

  const isEmailFocused = focusedField === 'email';
  const isPasswordFocused = focusedField === 'password';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.loginLogoWrap}>
              <Image source={require('../../../assets/img/malegaon-logo.jpeg')} style={styles.loginLogo} resizeMode="contain" />
            </View>
            <Text style={styles.govtLabel}>MAHARASHTRA GOVTECH PORTAL</Text>
            <Text style={styles.title}>नगरपंचायत माळेगाव बु.</Text>
            <Text style={styles.loginEnglishTitle}>Field Survey & Property Tax App</Text>

            <View style={styles.goldLine} />

            <Text style={styles.subtitle}>
              Sign in to continue to your account
            </Text>
          </View>

          {/* Login Form Card */}
          <View style={styles.loginCard}>

            {/* Email */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                Email Address
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  isEmailFocused && styles.inputFocused,
                ]}
              >
                <Mail
                  size={20}
                  color={isEmailFocused ? '#1E3A8A' : '#64748B'}
                />

                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={value => {
                    setEmail(value);
                    clearError();
                  }}
                  placeholder="Enter your email"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  blurOnSubmit={false}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  isPasswordFocused && styles.inputFocused,
                ]}
              >
                <Lock
                  size={20}
                  color={isPasswordFocused ? '#1E3A8A' : '#64748B'}
                />

                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={value => {
                    setPassword(value);
                    clearError();
                  }}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onSubmitEditing={handleLogin}
                />

                <TouchableOpacity
                  onPress={() =>
                    setShowPassword(value => !value)
                  }
                  style={styles.eyeButton}
                  activeOpacity={0.7}
                >
                  {showPassword ? (
                    <EyeOff
                      size={20}
                      color="#C2410C"
                    />
                  ) : (
                    <Eye
                      size={20}
                      color="#C2410C"
                    />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Error Message */}
            {!!errorMessage && (
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            )}

            {/* Login Button */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>
                  Login
                </Text>
              )}
            </TouchableOpacity>

            {/* Security Text */}
            <Text style={styles.securityText}>
              Secure Login
            </Text>

          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  content: {
    paddingHorizontal: 26,
    paddingVertical: 36,
  },

  header: {
    marginBottom: 22,
    alignItems: 'center',
    backgroundColor: '#1E3A8A',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  loginLogoWrap: {width: 82, height: 82, borderRadius: 41, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#FBBF24', padding: 5, alignItems: 'center', justifyContent: 'center', marginBottom: 10},
  loginLogo: {width: '100%', height: '100%', borderRadius: 40},
  govtLabel: {fontSize: 9, fontWeight: '800', letterSpacing: 1, color: '#C2410C', marginBottom: 5},
  loginEnglishTitle: {fontSize: 12, fontWeight: '600', color: '#DBEAFE', marginTop: 4, marginBottom: 8},

  title: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },

  goldLine: {
    width: 42,
    height: 4,
    backgroundColor: '#FBBF24',
    borderRadius: 4,
    marginTop: 12,
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 14,
    color: '#DBEAFE',
  },

  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: '#DBEAFE',

    shadowColor: '#1E3A8A',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },

  fieldContainer: {
    marginBottom: 22,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 9,
  },

  inputContainer: {
    height: 58,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DBEAFE',
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  inputFocused: {
    borderColor: '#1E3A8A',
  },

  input: {
    flex: 1,
    height: 58,
    fontSize: 15,
    color: '#0F172A',
    marginLeft: 12,
    paddingVertical: 0,
    includeFontPadding: false,
  },

  eyeButton: {
    padding: 6,
    marginLeft: 4,
  },

  errorText: {
    color: '#B42318',
    fontSize: 13,
    marginBottom: 16,
  },

  loginButton: {
    height: 58,
    backgroundColor: '#1E3A8A',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FBBF24',
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  disabledButton: {
    opacity: 0.7,
  },

  securityText: {
    textAlign: 'center',
    color: '#64748B',
    fontSize: 12,
    marginTop: 22,
    letterSpacing: 0.5,
  },
});
