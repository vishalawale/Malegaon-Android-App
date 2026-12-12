import React, {useCallback, useEffect, useState} from 'react';

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  UserRound,
  Pencil,
  Phone,
  Mail,
  BriefcaseBusiness,
  BadgeCheck,
  IdCard,
  Languages,
  LogOut,
  MapPin,
  RefreshCw,
} from 'lucide-react-native';

import {useTranslation} from 'react-i18next';

import { useAuthStore } from '@features/auth/store/useAuthStore';
import {MnpAppHeader} from '@shared/components/MnpAppHeader';
import {MnpCard} from '@shared/components/MnpCard';
import {MnpButton} from '@shared/components/MnpButton';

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
  const {i18n} = useTranslation();

  const {user, logout} = useAuthStore();

  const [profile, setProfile] = useState<SurveyorProfile | null>(null);

  const [draftProfile, setDraftProfile] =
    useState<SurveyorProfile>(emptyProfile);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const isMarathi = i18n.language === 'mr';

  const label = (english: string, marathi: string) =>
    isMarathi ? marathi : english;

  const loggedInEmail =
    user?.email ?? (user as any)?.userName ?? '';

    console.log('FETCH PROFILE FUNCTION CALLED');

  const fetchProfile = useCallback(async () => {
  try {
    setLoading(true);
    setError('');

    if (!loggedInEmail) {
      throw new Error('Logged-in user email not found.');
    }

    const response =
      await surveyorProfileApi.getLoggedInEmployee(loggedInEmail);

    console.log('PROFILE SCREEN RESPONSE:', response);
    console.log('PROFILE WARD NAME:', response.wardName);
    console.log('PROFILE WARD ID:', response.wardId);

    setProfile(response);
    setDraftProfile(response);
  } catch (err: any) {
    console.log('PROFILE FETCH ERROR:', err);

    setError(
      err.response?.data?.message ??
        err.message ??
        'Unable to load profile.',
    );
  } finally {
    setLoading(false);
  }
}, [loggedInEmail]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateDraft = (
    field: keyof SurveyorProfile,
    value: string,
  ) => {
    setDraftProfile(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const validateProfile = () => {
    if (!draftProfile.fullName.trim()) {
      return label('Please enter full name.', 'कृपया पूर्ण नाव टाका.');
    }

    if (!/^\d{10}$/.test(draftProfile.mobileNumber.trim())) {
      return label(
        'Enter valid 10 digit mobile number.',
        'योग्य १० अंकी मोबाईल नंबर टाका.',
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(draftProfile.emailAddress.trim())) {
      return label('Enter valid email address.', 'योग्य ईमेल टाका.');
    }

    if (!draftProfile.designation.trim()) {
      return label('Please enter designation.', 'कृपया पदनाम टाका.');
    }

    return '';
  };

  const handleSave = async () => {
  const validationMessage = validateProfile();

  if (validationMessage) {
    Alert.alert(
      label('Validation Error', 'त्रुटी'),
      validationMessage,
    );
    return;
  }

  try {
    setSaving(true);

    // Update API
    const updatedProfile =
      await surveyorProfileApi.updateProfile(draftProfile);

    // Update profile screen data
    setProfile(updatedProfile);
    setDraftProfile(updatedProfile);

    // Close edit mode and show profile
    setIsEditing(false);

    Alert.alert(
      label('Success', 'यशस्वी'),
      label(
        'Profile updated successfully.',
        'प्रोफाइल यशस्वीरित्या अपडेट झाले.',
      ),
    );
  } catch (err: any) {
    Alert.alert(
      label('Update Failed', 'अपडेट अयशस्वी'),
      err.response?.data?.message ??
        err.message ??
        label('Unable to update profile.', 'प्रोफाइल अपडेट करता आले नाही.'),
    );
  } finally {
    setSaving(false);
  }
};
  const handleCancel = () => {
    if (profile) {
      setDraftProfile(profile);
    }

    setIsEditing(false);
  };

  const toggleLanguage = async () => {
    await i18n.changeLanguage(isMarathi ? 'en' : 'mr');
  };

  const handleLogout = () => {
    Alert.alert(
      label('Logout', 'लॉगआउट'),
      label(
        'Are you sure you want to logout?',
        'तुम्हाला लॉगआउट करायचे आहे का?',
      ),
      [
        {
          text: label('Cancel', 'रद्द करा'),
          style: 'cancel',
        },
        {
          text: label('Logout', 'लॉगआउट'),
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />

        <Text style={styles.loadingText}>
          {label('Loading profile...', 'प्रोफाइल लोड होत आहे...')}
        </Text>
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={styles.container}>
        <MnpAppHeader title={label('My Profile', 'माझे प्रोफाइल')} />

        <View style={styles.errorContainer}>
          <UserRound size={45} color={colors.textSecondary} />

          <Text style={styles.errorTitle}>
            {label('Profile Not Available', 'प्रोफाइल उपलब्ध नाही')}
          </Text>

          <Text style={styles.errorText}>{error}</Text>

          <MnpButton
            title={label('Retry', 'पुन्हा प्रयत्न करा')}
            onPress={fetchProfile}
          />
        </View>
      </View>
    );
  }

  return (
   <View style={styles.container}>
 
    <MnpAppHeader title={label('My Profile', 'माझे प्रोफाइल')} />


      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>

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
            <BadgeCheck size={15} color="#1B6B63" />

            <Text style={styles.statusText}>
              {profile.status || '-'}
            </Text>
          </View>

          <Text style={styles.employeeCode}>
            {label('Employee Code', 'कर्मचारी कोड')}:{' '}
            {profile.employeeCode || '-'}
          </Text>
        </MnpCard>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {label('Personal Information', 'वैयक्तिक माहिती')}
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
                {label('Edit', 'बदल करा')}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <MnpCard style={styles.infoCard}>
          <ProfileField
            icon={<UserRound size={19} color={colors.primary} />}
            title={label('Full Name', 'पूर्ण नाव')}
            value={draftProfile.fullName}
            editable={isEditing}
            onChangeText={value => updateDraft('fullName', value)}
          />

          <View style={styles.separator} />

          <ProfileField
            icon={<Phone size={19} color={colors.primary} />}
            title={label('Mobile Number', 'मोबाईल नंबर')}
            value={draftProfile.mobileNumber}
            editable={isEditing}
            keyboardType="phone-pad"
            onChangeText={value => updateDraft('mobileNumber', value)}
          />

          <View style={styles.separator} />

          <ProfileField
            icon={<Mail size={19} color={colors.primary} />}
            title={label('Email Address', 'ईमेल')}
            value={draftProfile.emailAddress}
            editable={isEditing}
            keyboardType="email-address"
            onChangeText={value => updateDraft('emailAddress', value)}
          />

          <View style={styles.separator} />

          <ProfileField
            icon={<BriefcaseBusiness size={19} color={colors.primary} />}
            title={label('Designation', 'पदनाम')}
            value={draftProfile.designation}
            editable={isEditing}
            onChangeText={value => updateDraft('designation', value)}
          />

          {/* <View style={styles.separator} />

          <ProfileField
            icon={<MapPin size={19} color={colors.primary} />}
            title={label('Ward', 'प्रभाग')}
            value={profile.wardName || '-'}
            editable={false}
          /> */}

          <View style={styles.separator} />

          <ProfileField
            icon={<IdCard size={19} color={colors.primary} />}
            title={label('Employee ID', 'कर्मचारी आयडी')}
            value={String(profile.employeeId)}
            editable={false}
          />
        </MnpCard>

        {isEditing && (
          <View style={styles.actionRow}>
            <View style={styles.actionButton}>
              <MnpButton
                title={label('Cancel', 'रद्द करा')}
                variant="outline"
                onPress={handleCancel}
                disabled={saving}
              />
            </View>

            <View style={styles.actionButton}>
              <MnpButton
                title={label('Save Changes', 'बदल जतन करा')}
                onPress={handleSave}
                loading={saving}
                disabled={saving}
              />
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>
          {label('Preferences', 'प्राधान्ये')}
        </Text>

        <MnpCard style={styles.preferenceCard}>
          <View style={styles.preferenceRow}>
            <View style={styles.preferenceLeft}>
              <Languages size={20} color={colors.primary} />

              <Text style={styles.preferenceText}>
                {label('App Language', 'अ‍ॅपची भाषा')}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.languageButton}
              onPress={toggleLanguage}>
              <Text style={styles.languageButtonText}>
                {isMarathi ? 'मराठी' : 'English'}
              </Text>
            </TouchableOpacity>
          </View>
        </MnpCard>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchProfile}>
          <RefreshCw size={17} color={colors.primary} />

          <Text style={styles.refreshText}>
            {label('Refresh Profile', 'प्रोफाइल रिफ्रेश करा')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}>
          <LogOut size={19} color="#D32F2F" />

          <Text style={styles.logoutText}>
            {label('Logout', 'लॉगआउट')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.footerText}>
          {label(
            'Malegaon Nagar Panchayat',
            'मालेगाव नगर पंचायत',
          )}
        </Text>
      </ScrollView>
    </View>
  );
};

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
        <Text style={styles.fieldTitle}>{title}</Text>

        {editable ? (
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            autoCapitalize={
              keyboardType === 'email-address' ? 'none' : 'words'
            }
            placeholder={title}
            placeholderTextColor={colors.textSecondary}
          />
        ) : (
          <Text style={styles.fieldValue}>{value || '-'}</Text>
        )}
      </View>
    </View>
  );
};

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
    backgroundColor: '#E4F3EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
    gap: 5,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1B6B63',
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
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.textPrimary,
    fontSize: 14,
    backgroundColor: colors.surface,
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

  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  preferenceText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  languageButton: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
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
    borderColor: '#F2CACA',
    borderRadius: 10,
    backgroundColor: '#FFF7F7',
    marginTop: 8,
  },

  logoutText: {
    color: '#D32F2F',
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
    color: '#D32F2F',
    textAlign: 'center',
    marginVertical: 15,
  },
});