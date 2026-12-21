
import React, {useCallback, useEffect, useState} from 'react';

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  Pencil,
  Phone,
  Mail,
  BriefcaseBusiness,
  BadgeCheck,
  IdCard,
  Languages,
  LogOut,
  RefreshCw,
} from 'lucide-react-native';

import {useTranslation} from 'react-i18next';

import {
  changeAppLanguage,
  type AppLanguage,
} from '@shared/localization/i18n';

import {useAuthStore} from '@features/auth/store/useAuthStore';
import {translateDisplayValue} from '@shared/localization/displayValue';

import {
  MnpAppHeader,
  MnpButton,
  MnpCard,
  MnpMessage,
  MnpTextInput,
  ScreenContainer,
} from '@shared/components';

import {colors} from '@shared/theme';

import {surveyorProfileApi} from '../services/surveyorProfileApi';

import type {SurveyorProfile} from '../models/surveyorProfileTypes';

const emptyProfile: SurveyorProfile = {
  employeeId: 0,
  employeeCode: '',
  fullName: '',
  mobileNumber: '',
  emailAddress: '',
  designation: '',
  status: '',
  wardName: '',
};

export const ProfileScreen = () => {
  const {t, i18n} = useTranslation();

  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const {user, logout} = useAuthStore();

  const [profile, setProfile] = useState<SurveyorProfile | null>(null);

  const [draftProfile, setDraftProfile] =
    useState<SurveyorProfile>(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const isMarathi = i18n.language.startsWith('mr');

  const loggedInEmail = user?.email ?? '';

  // Fetch Profile API
  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (!loggedInEmail) {
        throw new Error('Logged-in user email not found.');
      }

      const response =
        await surveyorProfileApi.getLoggedInEmployee(loggedInEmail);

      setProfile(response);
      setDraftProfile(response);
    } catch (err: any) {
      setError(
        err.response?.data?.message ??
          err.message ??
          'Unable to load profile.',
      );
    } finally {
      setLoading(false);
    }
  }, [loggedInEmail, t]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Update Draft Profile
  const updateDraft = (
    field: keyof SurveyorProfile,
    value: string,
  ) => {
    setDraftProfile(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  // Validate Profile
  const validateProfile = () => {
    if (!draftProfile.fullName.trim()) {
      return t('profile.validation.fullNameRequired');
    }

    if (!/^\d{10}$/.test(draftProfile.mobileNumber.trim())) {
      return t('profile.validation.mobileInvalid');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(draftProfile.emailAddress.trim())) {
      return t('profile.validation.emailInvalid');
    }

    // if (!draftProfile.designation.trim()) {
    //   return t('profile.validation.designationRequired');
    // }

    return '';
  };

  // Validate Change Password
  const validatePassword = () => {
    //Current Password 
    // if (
    //   !currentPassword.trim() ||
    //   !newPassword ||
    //   !confirmPassword
    // ) {
    //   return t('profile.password.required');
    // }
    if (!newPassword.trim() || !confirmPassword.trim()) {
      setPasswordError(t('profile.password.required'));
      return false;
    }

    if (newPassword.length < 8) {
      return t('profile.password.minimumLength');
    }

    if (currentPassword === newPassword) {
      return t('profile.password.samePassword');
    }

    if (newPassword !== confirmPassword) {
      return t('profile.password.notMatch');
    }

    return '';
  };

  // Save Profile
  const handleSave = async () => {
    const validationMessage = validateProfile();

    if (validationMessage) {
      Alert.alert(
        t('profile.alerts.validationTitle'),
        validationMessage,
      );
      return;
    }

    try {
      setSaving(true);

      // Existing Update API
      const updatedProfile =
        await surveyorProfileApi.updateProfile(draftProfile);

      setProfile(updatedProfile);
      setDraftProfile(updatedProfile);

      setIsEditing(false);

      Alert.alert(
        t('profile.alerts.successTitle'),
        t('profile.alerts.updated'),
      );
    } catch (err: any) {
      Alert.alert(
        t('profile.alerts.updateFailed'),
        err.response?.data?.message ??
          err.message ??
          t('profile.alerts.updateError'),
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel Edit
  const handleCancel = () => {
    if (profile) {
      setDraftProfile(profile);
    }

    setIsEditing(false);
  };

  // Change Password
  const handleChangePassword = async () => {
    const validationMessage = validatePassword();

    if (validationMessage) {
      setPasswordError(validationMessage);
      return;
    }

    try {
      setPasswordLoading(true);
      setPasswordError('');

      if (!profile) {
        setPasswordError(t('profile.notAvailable'));
        return;
      }

      await surveyorProfileApi.changePassword(profile, {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setShowPasswordForm(false);

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      Alert.alert(
        t('profile.alerts.successTitle'),
        t('profile.password.success'),
      );
    } catch (err: any) {
      setPasswordError(
        err.response?.data?.message ??
          err.message ??
          t('profile.password.updateFailed'),
      );
    } finally {
      setPasswordLoading(false);
    }
  };
  // Change App Language
  const toggleLanguage = async () => {
    const newLanguage: AppLanguage = isMarathi ? 'en' : 'mr';

    await changeAppLanguage(newLanguage);
  };

  // Logout
  const handleLogout = () => {
    Alert.alert(
      t('profile.logout'),
      t('profile.alerts.logoutConfirm'),
      [
        {
          text: t('profile.cancel'),
          style: 'cancel',
        },
        {
          text: t('profile.logout'),
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ],
    );
  };

  // Loading Screen
  if (loading) {
    return (
      <ScreenContainer style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />

        <Text style={styles.loadingText}>
          {t('profile.loading')}
        </Text>
      </ScreenContainer>
    );
  }

  // Error Screen
  if (error || !profile) {
    return (
      <ScreenContainer style={styles.container}>
        <MnpAppHeader title={t('profile.title')} />

        <View style={styles.errorContainer}>
          <UserRound size={45} color={colors.textSecondary} />

          <Text style={styles.errorTitle}>
            {t('profile.notAvailable')}
          </Text>

          <MnpMessage message={error} type="error" />

          <MnpButton
            title={t('profile.retry')}
            onPress={fetchProfile}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer style={styles.container}>
      <MnpAppHeader title={t('profile.title')} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

        {/* Profile Header */}
        <MnpCard style={styles.profileHeaderCard}>
          <View style={styles.avatarContainer}>
            <UserRound size={48} color={colors.primary} />
          </View>

          <Text style={styles.profileName}>
            {profile.fullName || '-'}
          </Text>

          <Text style={styles.designationText}>
            {profile.designation || '-'}
          </Text>

          <View style={styles.statusBadge}>
            <BadgeCheck size={15} color={colors.successText} />

            <Text style={styles.statusText}>
              {profile.status ? translateDisplayValue(profile.status, t) : '-'}
            </Text>
          </View>

          <Text style={styles.employeeCode}>
            {t('profile.employeeCode')}:{' '}
            {profile.employeeCode || '-'}
          </Text>
        </MnpCard>

        {/* Personal Information */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('profile.personalInformation')}
          </Text>

          {!isEditing && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                setDraftProfile(profile);
                setIsEditing(true);
              }}>
              <Pencil size={16} color={colors.primary} />

              <Text style={styles.editButtonText}>
                {t('profile.edit')}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <MnpCard style={styles.infoCard}>
          <ProfileField
            icon={<UserRound size={19} color={colors.primary} />}
            title={t('profile.fullName')}
            value={draftProfile.fullName}
            editable={isEditing}
            onChangeText={value => updateDraft('fullName', value)}
          />

          <View style={styles.separator} />

          <ProfileField
            icon={<Phone size={19} color={colors.primary} />}
            title={t('profile.mobileNumber')}
            value={draftProfile.mobileNumber}
            editable={isEditing}
            keyboardType="phone-pad"
            onChangeText={value => updateDraft('mobileNumber', value)}
          />

          <View style={styles.separator} />

          <ProfileField
            icon={<Mail size={19} color={colors.primary} />}
            title={t('profile.emailAddress')}
            value={draftProfile.emailAddress}
            editable={isEditing}
            keyboardType="email-address"
            onChangeText={value => updateDraft('emailAddress', value)}
          />

          <View style={styles.separator} />
            <ProfileField
              icon={
                <BriefcaseBusiness
                  size={19}
                  color={colors.primary}
                />
              }
              title={t('profile.designation')}
              value={profile.designation}
              editable={false}
            />

          <View style={styles.separator} />

          <ProfileField
            icon={<IdCard size={19} color={colors.primary} />}
            title={t('profile.employeeId')}
            value={String(profile.employeeId)}
            editable={false}
          />
        </MnpCard>

        {/* Edit Actions */}
        {isEditing && (
          <View style={styles.actionRow}>
            <View style={styles.actionButton}>
              <MnpButton
                title={t('profile.cancel')}
                variant="outline"
                onPress={handleCancel}
                disabled={saving}
              />
            </View>

            <View style={styles.actionButton}>
              <MnpButton
                title={t('profile.saveChanges')}
                onPress={handleSave}
                loading={saving}
                disabled={saving}
              />
            </View>
          </View>
        )}

        {/* Preferences */}
        <Text style={styles.sectionTitle}>
          {t('profile.preferences')}
        </Text>

        {/* Change Password - Separate Card */}
        <Text style={styles.sectionTitle}>
          {t('profile.changePassword')}
        </Text>

        <MnpCard style={styles.preferenceCard}>
          <TouchableOpacity
            style={styles.preferenceRow}
            onPress={() => {
              setShowPasswordForm(!showPasswordForm);
              setPasswordError('');
            }}
            disabled={passwordLoading}>
            <View style={styles.preferenceLeft}>
              <LockKeyhole size={20} color={colors.primary} />
              <Text style={styles.preferenceText}>
                {t('profile.changePassword')}
              </Text>
            </View>

            <View style={styles.languageButton}>
              <Text style={styles.languageButtonText}>
                {showPasswordForm
                  ? t('profile.cancel')
                  : t('profile.change')}
              </Text>
            </View>
          </TouchableOpacity>

          {showPasswordForm && (
            <View style={styles.passwordForm}>
              {/*<View style={styles.passwordInputWrapper}>
                <MnpTextInput
                  label={t('profile.password.current')}
                  value={currentPassword}
                  onChangeText={value => {
                    setCurrentPassword(value);
                    setPasswordError('');
                  }}
                  secureTextEntry={!showCurrentPassword}
                  placeholder={t('profile.password.currentPlaceholder')}
                  autoCapitalize="none"
                  style={styles.passwordTextInput}
                />
                <TouchableOpacity
                  style={styles.passwordVisibilityInside}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showCurrentPassword
                      ? t('login.hidePassword')
                      : t('login.showPassword')
                  }>
                  {showCurrentPassword ? (
                    <EyeOff size={18} color={colors.textSecondary} />
                  ) : (
                    <Eye size={18} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>*/}

              <View style={styles.passwordInputWrapper}>
                <MnpTextInput
                  label={t('profile.password.new')}
                  value={newPassword}
                  onChangeText={value => {
                    setNewPassword(value);
                    setPasswordError('');
                  }}
                  secureTextEntry={!showNewPassword}
                  placeholder={t('profile.password.newPlaceholder')}
                  autoCapitalize="none"
                  style={styles.passwordTextInput}
                />
                <TouchableOpacity
                  style={styles.passwordVisibilityInside}
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showNewPassword
                      ? t('login.hidePassword')
                      : t('login.showPassword')
                  }>
                  {showNewPassword ? (
                    <EyeOff size={18} color={colors.textSecondary} />
                  ) : (
                    <Eye size={18} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.passwordInputWrapper}>
                <MnpTextInput
                  label={t('profile.password.confirm')}
                  value={confirmPassword}
                  onChangeText={value => {
                    setConfirmPassword(value);
                    setPasswordError('');
                  }}
                  secureTextEntry={!showConfirmPassword}
                  placeholder={t('profile.password.confirmPlaceholder')}
                  autoCapitalize="none"
                  style={styles.passwordTextInput}
                />
                <TouchableOpacity
                  style={styles.passwordVisibilityInside}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? t('login.hidePassword')
                      : t('login.showPassword')
                  }>
                  {showConfirmPassword ? (
                    <EyeOff size={18} color={colors.textSecondary} />
                  ) : (
                    <Eye size={18} color={colors.textSecondary} />
                  )}
                </TouchableOpacity>
              </View>

              {passwordError !== '' && (
                <MnpMessage message={passwordError} type="error" />
              )}

              <MnpButton
                title={t('profile.password.submit')}
                onPress={handleChangePassword}
                loading={passwordLoading}
                disabled={passwordLoading}
              />
            </View>
          )}
        </MnpCard>

        {/* App Language - Separate Card */}
        <Text style={styles.sectionTitle}>
          {t('profile.language')}
        </Text>

        <MnpCard style={styles.preferenceCard}>
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceLeft}>
              <Languages size={20} color={colors.primary} />
              <Text style={styles.preferenceText}>
                {t('profile.language')}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.languageButton}
              onPress={toggleLanguage}>
              <Text style={styles.languageButtonText}>
                {isMarathi
                  ? t('profile.marathi')
                  : t('profile.english')}
              </Text>
            </TouchableOpacity>
          </View>
        </MnpCard>
        {/* Refresh Profile */}
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchProfile}>
          <RefreshCw size={17} color={colors.primary} />

          <Text style={styles.refreshText}>
            {t('profile.refresh')}
          </Text>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}>
          <LogOut size={19} color={colors.error} />

          <Text style={styles.logoutText}>
            {t('profile.logout')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          {t('profile.footer')}
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
};

// Profile Field Component
interface ProfileFieldProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  editable: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'email-address';
  onChangeText?: (value: string) => void;
}

const ProfileField = ({
  icon,
  title,
  value,
  editable,
  keyboardType = 'default',
  onChangeText,
}: ProfileFieldProps) => {
  return (
    <View style={styles.fieldContainer}>
      <View style={styles.fieldIcon}>{icon}</View>

      <View style={styles.fieldContent}>
        {editable ? (
          <MnpTextInput
            label={title}
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            autoCapitalize={
              keyboardType === 'email-address' ? 'none' : 'words'
            }
            placeholder={title}
            containerStyle={styles.inputContainer}
          />
        ) : (
          <>
            <Text style={styles.fieldTitle}>{title}</Text>
            <Text style={styles.fieldValue}>{value || '-'}</Text>
          </>
        )}
      </View>
    </View>
  );
};

// Styles - Existing Design Preserved
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 35,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: 12,
    color: colors.textSecondary,
    fontSize: 14,
  },

  profileHeaderCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginBottom: 20,
  },

  avatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  profileName: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },

  designationText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSurface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
    gap: 5,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.successText,
  },

  employeeCode: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 12,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },

  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 8,
  },

  editButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },

  infoCard: {
    padding: 15,
    marginBottom: 20,
  },

  fieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  fieldIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  fieldContent: {
    flex: 1,
  },

  inputContainer: {
    flex: 1,
    marginBottom: 0,
  },

  fieldTitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 5,
  },

  fieldValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  input: {
    color: colors.textPrimary,
  },

  separator: {
    height: 1,
    backgroundColor: colors.border,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },

  actionButton: {
    flex: 1,
  },

  preferenceCard: {
    padding: 15,
    marginBottom: 15,
  },
  passwordForm: {
  marginTop: 18,
  marginBottom: 15,
  gap: 10,
  },

  passwordInputWrapper: {
    position: 'relative',
  },

  passwordTextInput: {
    paddingRight: 48,
  },

  passwordVisibilityInside: {
    position: 'absolute',
    right: 12,
    bottom: 14,
    zIndex: 2,
    padding: 6,
  },

  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    minHeight: 48,
  },

  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },

  preferenceText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  languageButton: {
    backgroundColor: colors.primaryLight,
    minWidth: 86,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  languageButtonText: {
    color: colors.primary,
    fontWeight: '700',
  },

  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 13,
    gap: 8,
  },

  refreshText: {
    color: colors.primary,
    fontWeight: '600',
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 10,
    backgroundColor: colors.errorSurface,
    marginTop: 8,
  },

  logoutText: {
    color: colors.error,
    fontWeight: '700',
    fontSize: 14,
  },

  footerText: {
    textAlign: 'center',
    marginTop: 22,
    color: colors.textSecondary,
    fontSize: 12,
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 25,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 15,
  },

  errorText: {
    fontSize: 13,
    color: colors.error,
    textAlign: 'center',
    marginVertical: 15,
  },
});
