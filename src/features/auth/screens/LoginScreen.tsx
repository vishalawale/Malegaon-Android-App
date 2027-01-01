
import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';

import {
  Image,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Smartphone,
  ShieldCheck,
} from 'lucide-react-native';

import {useAuthStore} from '@features/auth/store/useAuthStore';

import {
  MnpButton,
  MnpCard,
  MnpMessage,
  ScreenContainer,
} from '@shared/components';
import {colors, radius, spacing, typography} from '@shared/theme';

type LoginMode = 'otp' | 'email';

export const LoginScreen = () => {
  const {t} = useTranslation();
  // Login mode
  const [mode, setMode] = useState<LoginMode>('otp');

  // Email login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Mobile OTP states
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [developmentOtp, setDevelopmentOtp] = useState<string | null>(null);
    // Input focus
  const [focusedField, setFocusedField] = useState<
    'email' | 'password' | 'mobile' | null
  >(null);

  // Local validation
  const [validationError, setValidationError] = useState('');

  // Authentication store
  const {
    login,
    sendSurveyorOtp,
    resendSurveyorOtp,
    verifySurveyorOtp,
    isLoading,
    errorMessage,
    clearError,
  } = useAuthStore();

  // Clear messages
  const clearMessages = () => {
    setValidationError('');
    clearError();
  };

  // Change login mode
  const handleModeChange = (selectedMode: LoginMode) => {
    setMode(selectedMode);
    setOtp('');
    setOtpSent(false);
    setDevelopmentOtp(null);
    clearMessages();
    setFocusedField(null);
  };

  // Email validation
  const isValidEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  };

  // Email and password login
  const handleLogin = async () => {
    if (isLoading) {
      return;
    }

    const trimmedEmail = email.trim();

    clearMessages();

    if (!trimmedEmail) {
      setValidationError(t('login.validation.emailRequired'));
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setValidationError(t('login.validation.emailInvalid'));
      return;
    }

    if (!password) {
      setValidationError(t('login.validation.passwordRequired'));
      return;
    }

    try {
      // Existing authentication logic
      // Token storage and Surveyor role verification
      // are handled inside useAuthStore.

      await login({
        email: trimmedEmail,
        password,
      });
    } catch {
      setValidationError(t('login.validation.failed'));
    }
  };
    const handleSendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setValidationError('Enter a valid 10-digit mobile number.');
      return;
    }

    clearError();
    setValidationError('');

    const response = await sendSurveyorOtp(mobile);

    if (response) {
      setOtpSent(true);
      setOtp('');
      setDevelopmentOtp(response.developmentOtp ?? null);
    }
  };

  const handleResendOtp = async () => {
    clearError();

    const response = await resendSurveyorOtp(mobile);

    if (response) {
      setOtp('');
      setDevelopmentOtp(response.developmentOtp ?? null);
    }
  };

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setValidationError('Enter a valid 6-digit OTP.');
      return;
    }

    setValidationError('');
    await verifySurveyorOtp(mobile, otp);
  };

  const isEmailFocused = focusedField === 'email';
  const isPasswordFocused = focusedField === 'password';
  const isMobileFocused = focusedField === 'mobile';

  const authErrorKeys: Record<string, string> = {
    'Login failed. Please try again.': 'failed',
    'Invalid email or password.': 'invalidCredentials',
    'Access denied.': 'accessDenied',
    'Request timed out. Please try again.': 'timedOut',
    'Unable to connect to server.': 'connection',
    'Only Surveyors can login to this application.': 'role',
    'Unable to save login token securely.': 'token',
    'Unable to save login session securely.': 'session',
  };
  const displayError = validationError || (errorMessage
    ? authErrorKeys[errorMessage]
      ? t(`login.authErrors.${authErrorKeys[errorMessage]}`)
      : errorMessage
    : '');

  return (
    <>
      <StatusBar barStyle="light-content" />
      <ScreenContainer statusBarBackgroundColor={colors.brand}>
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
            <View style={styles.loginHeader}>
              <Image
                source={require('../../../assets/img/malegaon-logo.jpeg')}
                style={styles.loginLogo}
                resizeMode="cover"
                accessibilityLabel={t('login.logoAlt')}
              />
              {/* <View style={styles.portalBadge}>
                <Text style={styles.portalBadgeText}>
                  {t('login.portal')}
                </Text>
              </View> */}
              <Text style={styles.loginHeaderTitle}>नगरपंचायत माळेगाव बु.</Text>
              <Text style={styles.loginHeaderSubtitle}>
                {t('login.appDescription')}
              </Text>
            </View>

        <View style={styles.content}>

          {/* Login Mode Tabs */}
          <View style={styles.tabContainer}>

            <TouchableOpacity
              style={[
                styles.tab,
                mode === 'otp' && styles.activeTab,
              ]}
              onPress={() => handleModeChange('otp')}
              activeOpacity={0.8}
            >
              <Smartphone
                size={17}
                color={
                  mode === 'otp'
                    ? colors.primary
                    : colors.textSecondary
                }
              />

              <Text
                style={[
                  styles.tabText,
                  mode === 'otp' && styles.activeTabText,
                ]}
              >
                {t('login.otpTitle')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                mode === 'email' && styles.activeTab,
              ]}
              onPress={() => handleModeChange('email')}
              activeOpacity={0.8}
            >
              <Mail
                size={17}
                color={
                  mode === 'email'
                    ? colors.primary
                    : colors.textSecondary
                }
              />

              <Text
                style={[
                  styles.tabText,
                  mode === 'email' && styles.activeTabText,
                ]}
              >
                {t('login.emailMode')}
              </Text>
            </TouchableOpacity>

          </View>

          {/* Login Card */}
          <MnpCard style={styles.mainCard}>

            {mode === 'otp' ? (
              <>
                {/* Mobile OTP Login */}
                <View style={styles.cardHeading}>
                  <View style={styles.headingIcon}>
                    <Smartphone
                      size={22}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.headingInfo}>
                    <Text style={styles.headingTitle}>
                      {t('login.otpTitle')}
                    </Text>

                    <Text style={styles.headingSubtitle}>
                      {t('login.otpSubtitle')}
                    </Text>
                  </View>
                </View>

                <Text style={styles.label}>
                  {t('login.registeredMobile')}
                </Text>

                <View
                  style={[
                    styles.inputContainer,
                    isMobileFocused && styles.inputFocused,
                  ]}
                >
                  <View style={styles.countryCode}>
                    <Text style={styles.countryText}>+91</Text>
                  </View>

                  <TextInput
                    style={styles.input}
                    value={mobile}
                    onChangeText={value => {
                      setMobile(value.replace(/\D/g, '').slice(0, 10));
                      setOtp('');
                      setOtpSent(false);
                      setDevelopmentOtp(null);
                      clearMessages();
                    }}
                    placeholder={t('login.mobilePlaceholder')}
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="phone-pad"
                    maxLength={10}
                    onFocus={() => setFocusedField('mobile')}
                    onBlur={() => setFocusedField(null)}
                    accessibilityLabel={t('login.registeredMobile')}
                    
                  />
                </View>
                {/* <View style={styles.infoBox}>
                  <ShieldCheck
                    size={19}
                    color={colors.primary}
                  />

                  <Text style={styles.infoText}>
                    {t('login.otpInfo')}
                  </Text>
                </View>  */}
                {!!displayError && (
                  <MnpMessage message={displayError} type="error" />
                )}
                {!otpSent ? (
                  <MnpButton
                    title="Send OTP"
                    onPress={handleSendOtp}
                    loading={isLoading}
                    disabled={isLoading}
                    style={styles.loginButton}
                  />
                ) : (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Enter 6-digit OTP"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otp}
                      onChangeText={value => setOtp(value.replace(/\D/g, ''))}
                    />

                    <MnpButton
                      title="Verify OTP"
                      onPress={handleVerifyOtp}
                      loading={isLoading}
                      disabled={isLoading}
                      style={styles.loginButton}
                    />

                    <Pressable onPress={handleResendOtp} disabled={isLoading}>
                      <Text style={styles.infoText}>Resend OTP</Text>
                    </Pressable>

                    {developmentOtp ? (
                      <Text style={styles.infoText}>
                        Development OTP: {developmentOtp}
                      </Text>
                    ) : null}
                  </>
                )}
              </>
            ) : (
              <>
                {/* Email Login */}
                <View style={styles.cardHeading}>
                  <View style={styles.headingIcon}>
                    <Mail
                      size={22}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.headingInfo}>
                    <Text style={styles.headingTitle}>
                      {t('login.welcomeBack')}
                    </Text>

                    <Text style={styles.headingSubtitle}>
                      {t('login.subtitle')}
                    </Text>
                  </View>
                </View>

                {/* Email */}
                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>
                    {t('login.emailLabel')}
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      isEmailFocused && styles.inputFocused,
                    ]}
                  >
                    <Mail
                      size={19}
                      color={
                        isEmailFocused
                          ? colors.primary
                          : colors.textSecondary
                      }
                    />

                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={value => {
                        setEmail(value);
                        clearMessages();
                      }}
                      placeholder={t('login.emailPlaceholder')}
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      accessibilityLabel={t('profile.emailAddress')}
                    />
                  </View>
                </View>

                {/* Password */}
                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>
                    {t('login.passwordLabel')}
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      isPasswordFocused && styles.inputFocused,
                    ]}
                  >
                    <Lock
                      size={19}
                      color={
                        isPasswordFocused
                          ? colors.primary
                          : colors.textSecondary
                      }
                    />

                    <TextInput
                      style={styles.input}
                      value={password}
                      onChangeText={value => {
                        setPassword(value);
                        clearMessages();
                      }}
                      placeholder={t('login.passwordPlaceholder')}
                      placeholderTextColor={colors.textSecondary}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="current-password"
                      textContentType="password"
                      returnKeyType="done"
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      onSubmitEditing={handleLogin}
                      accessibilityLabel={t('login.passwordLabel')}
                    />

                    <TouchableOpacity
                      onPress={() =>
                        setShowPassword(value => !value)
                      }
                      style={styles.eyeButton}
                      activeOpacity={0.7}
                      accessibilityLabel={
                        showPassword
                          ? t('login.hidePassword')
                          : t('login.showPassword')
                      }
                    >
                      {showPassword ? (
                        <EyeOff
                          size={20}
                          color={colors.primary}
                        />
                      ) : (
                        <Eye
                          size={20}
                          color={colors.primary}
                        />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Error Message */}
                {!!displayError && (
                  <MnpMessage message={displayError} type="error" />
                )}

                {/* Login Button */}
                <MnpButton
                  title={t('login.submit')}
                  onPress={handleLogin}
                  loading={isLoading}
                  disabled={isLoading}
                  accessibilityLabel={t('login.accessibility')}
                  style={styles.loginButton}
                />

              </>
            )}

            {/* Security Footer */}
            {/* <View style={styles.securityContainer}>
              <ShieldCheck
                size={16}
                color={colors.success}
              /> */}

              {/* <Text style={styles.securityText}>
                {t('login.securityFooter')}
              </Text>
            </View> */}

          </MnpCard>

          {/* Offline Footer */}
          {/* <View style={styles.footer}>

            <View style={styles.footerLeft}>
              <View style={styles.statusDot} />

              <Text style={styles.footerText}>
                {t('login.offlineFooter')}
              </Text>
            </View>

            <Text style={styles.version}>
              v2.4.1 • MNP
            </Text>

           </View>  */}

        </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ScreenContainer>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    flexGrow: 1,
  },

  loginHeader: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },

  loginLogo: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.accentGold,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
  },

  portalBadge: {
    borderWidth: 1,
    borderColor: colors.accentGold,
    borderRadius: radius.full,
    backgroundColor: colors.onPrimaryOverlay,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    marginBottom: spacing.sm,
  },

  portalBadgeText: {
    color: colors.accentGold,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },

  loginHeaderTitle: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    textAlign: 'center',
  },

  loginHeaderSubtitle: {
    color: colors.primaryLight,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xxs,
    textAlign: 'center',
  },

  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 20,
    paddingBottom: 20,
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.cardMuted,
    padding: spacing.xs,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
  },

  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 48,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
  },

  activeTab: {
    backgroundColor: colors.white,
    elevation: 2,
  },

  tabText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  activeTabText: {
    color: colors.primary,
    fontWeight: '700',
  },

  mainCard: {
    padding: spacing.md,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
  },

  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },

  headingIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headingInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },

  headingTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.textPrimary,
  },

  headingSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  fieldContainer: {
    marginBottom: spacing.md,
  },

  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    letterSpacing: 0.4,
  },

  inputContainer: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },

  inputFocused: {
    borderColor: colors.primary,
    borderWidth: 1.5,
  },

  input: {
    flex: 1,
    minHeight: 52,
    marginLeft: spacing.sm,
    color: colors.textPrimary,
    fontSize: typography.fontSize.xs + 1,
    paddingVertical: 0,
    includeFontPadding: false,
  },

  eyeButton: {
    padding: spacing.sm,
    marginLeft: spacing.xs,
  },

  countryCode: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },

  countryText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },

  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    gap: 9,
  },

  infoText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    lineHeight: 17,
    color: colors.textSecondary,
  },

  disabledOtpButton: {
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },

  disabledOtpText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  errorContainer: {
    marginBottom: spacing.md,
  },

  loginButton: {
    marginTop: spacing.sm,
  },

  securityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    gap: 7,
  },

  securityText: {
    fontSize: typography.fontSize.xs,
    color: colors.success,
    fontWeight: '600',
  },

  footer: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.success,
  },

  footerText: {
    fontSize: typography.fontSize.xs,
    color: colors.success,
    fontWeight: '600',
  },

  version: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
});
