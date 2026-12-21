
import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';

import {
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';

import {useNavigation, useRoute} from '@react-navigation/native';

import {
  ScreenContainer,
  MnpAppHeader,
  MnpCard,
  MnpSectionTitle,
  MnpTextInput,
  MnpSelectModal,
  MnpButton,
  MnpMessage,
  MnpPhotoPicker,
  MnpSwitchRow,
} from '@shared/components';

import {
  colors,
  controlSize,
  radius,
  spacing,
  typography,
} from '@shared/theme';

import {citizenApi} from '../service/citizenApi';
import {addressService} from '../service/addressService';
import {
  AddCitizenForm,
  WardResponse,
  AddressTypeOption,
} from '../types/citizenTypes';

/**
 * Backend CitizenCreateDto requires CityId.
 * City field is hidden from the UI.
 */
const CITY_ID = 1;

const initialForm: AddCitizenForm = {
  NameMr: '',
  Name: '',
  Mobile: '',
  Email: '',
  WardId: null,
  PreferredLanguage: 'mr',
  AddressLine1: '',
  AddressLine2: '',
  AddressType: null,
  Pincode: '',
  IsDefault: true,
  AddressStatus: true,
  CitizenStatus: true,
  ProfilePhoto: null,
};

type Errors = {
  Name?: string;
  NameMr?: string;
  Mobile?: string;
  Email?: string;
  WardId?: string;
  AddressLine1?: string;
  Pincode?: string;
  AddressType?: string;
};

export const AddCitizenScreen = () => {
  const {t} = useTranslation();

  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const editCitizen = route.params?.citizen;
  const isEditMode = route.params?.mode === 'edit';

  // =====================================
  // FORM STATES
  // =====================================

  const [form, setForm] = useState<AddCitizenForm>(initialForm);

  const [wards, setWards] = useState<WardResponse[]>([]);
  const [addressTypes, setAddressTypes] =
    useState<AddressTypeOption[]>([]);

  const [loadingWards, setLoadingWards] = useState(false);
  const [loadingAddressTypes, setLoadingAddressTypes] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] =
    useState<'success' | 'error' | ''>('');

  // =====================================
  // UPDATE FORM FIELD
  // =====================================

  const updateField = <K extends keyof AddCitizenForm>(
    key: K,
    value: AddCitizenForm[K],
  ) => {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));

    setErrors(previous => ({
      ...previous,
      [key]: undefined,
    }));

    setMessage('');
    setMessageType('');
  };

  // =====================================
  // LOAD CITIZEN DATA FOR EDIT
  // =====================================

  const getField = (obj: any, ...keys: string[]) => {
    if (!obj) {
      return null;
    }

    for (const key of keys) {
      const actualKey = Object.keys(obj).find(
        item => item.toLowerCase() === key.toLowerCase(),
      );

      if (
        actualKey &&
        obj[actualKey] !== undefined &&
        obj[actualKey] !== null
      ) {
        return obj[actualKey];
      }
    }

    return null;
  };

  const loadCitizenForEdit = async () => {
    if (!isEditMode || !editCitizen) {
      return;
    }

    try {
      const addressId = getField(
        editCitizen,
        'addressId',
        'AddressId',
      );

      const response: any = await citizenApi.getAddresses();

      const addressList = Array.isArray(response)
        ? response
        : response?.data?.data ??
          response?.data ??
          response?.items ??
          [];

      const selectedAddress = addressList.find(
        (item: any) =>
          String(
            getField(item, 'addressId', 'AddressId', 'id', 'Id'),
          ) === String(addressId),
      );

      setForm({
        Name: getField(editCitizen, 'name', 'fullName') ?? '',
        NameMr: getField(editCitizen, 'nameMr', 'marathiName') ?? '',
        Mobile: String(
          getField(editCitizen, 'mobile', 'mobileNumber') ?? '',
        ),
        Email: getField(editCitizen, 'email') ?? '',
        WardId: getField(editCitizen, 'wardId', 'WardId') ?? null,

        PreferredLanguage:
          getField(editCitizen, 'preferredLanguage') ?? 'mr',

        AddressLine1:
          getField(selectedAddress, 'addressLine1') ?? '',

        AddressLine2:
          getField(selectedAddress, 'addressLine2') ?? '',

        AddressType:
          getField(
            selectedAddress,
            'addressTypeId',
            'addressType',
          ) ?? null,

        Pincode: String(
          getField(selectedAddress, 'pincode') ?? '',
        ),

        IsDefault:
          getField(selectedAddress, 'isDefault') ?? true,

        AddressStatus:
          getField(selectedAddress, 'isActive') ?? true,

        CitizenStatus:
          getField(editCitizen, 'isActive') ?? true,

        ProfilePhoto: null,
      });
    } catch (error: any) {
      console.log(
        'Load Citizen Edit Error:',
        error?.response?.data ?? error,
      );

      setMessage(t('addCitizen.messages.loadError'));
      setMessageType('error');
    }
  };

  // =====================================
  // PROFILE PHOTO PICKER
  // =====================================

  const handleImageResponse = (response: ImagePickerResponse) => {
    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      setMessage(
        response.errorMessage ||
          t('addCitizen.messages.photoSelectError'),
      );
      setMessageType('error');
      return;
    }

    const asset = response.assets?.[0];

    if (!asset?.uri) {
      return;
    }

    // Maximum file size: 5 MB
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      setMessage(t('addCitizen.messages.photoSizeError'));
      setMessageType('error');
      return;
    }

    // Allowed formats
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ];

    const imageType = asset.type || 'image/jpeg';

    if (!allowedTypes.includes(imageType.toLowerCase())) {
      setMessage(t('addCitizen.messages.photoFormatError'));
      setMessageType('error');
      return;
    }

    updateField('ProfilePhoto', {
      uri: asset.uri,
      name: asset.fileName || 'profile.jpg',
      type: imageType,
    });

    setMessage('');
  };

  const handleChooseGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 1,
      },
      handleImageResponse,
    );
  };

  const handleOpenCamera = async () => {
    try {
      if (Platform.OS === 'android') {
        const permission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );

        if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
          setMessage(t('addCitizen.messages.cameraPermission'));
          setMessageType('error');
          return;
        }
      }

      launchCamera(
        {
          mediaType: 'photo',
          cameraType: 'back',
          saveToPhotos: false,
        },
        handleImageResponse,
      );
    } catch (error) {
      setMessage(t('addCitizen.messages.cameraError'));
      setMessageType('error');
    }
  };

  const handleRemovePhoto = () => {
    updateField('ProfilePhoto', null);
  };

  // =====================================
  // LOAD WARDS
  // =====================================

  const loadWards = async () => {
    try {
      setLoadingWards(true);

      const result = await citizenApi.getWards();

      const activeWards = result.filter(
        item =>
          item.isActive === true &&
          item.isDeleted !== true &&
          item.cityId === CITY_ID,
      );

      setWards(activeWards);
    } catch (error: any) {
      console.log(
        'Ward API Error:',
        error?.response?.data || error,
      );

      setMessage(t('addCitizen.messages.wardLoadError'));
      setMessageType('error');
    } finally {
      setLoadingWards(false);
    }
  };

  // =====================================
  // LOAD ADDRESS TYPES
  // =====================================

  const loadAddressTypes = async () => {
    try {
      setLoadingAddressTypes(true);

      const result = await citizenApi.getAddressTypes();

      setAddressTypes(result);
    } catch (error: any) {
      console.log(
        'Address Type API Error:',
        error?.response?.data || error,
      );

      setMessage(t('addCitizen.messages.addressTypeLoadError'));
      setMessageType('error');
    } finally {
      setLoadingAddressTypes(false);
    }
  };

  // =====================================
  // INITIAL LOAD
  // =====================================

  useEffect(() => {
    loadWards();
    loadAddressTypes();

    if (isEditMode) {
      loadCitizenForEdit();
    }
  }, []);

  // =====================================
  // DROPDOWN OPTIONS
  // =====================================

  const wardOptions = wards.map(item => ({
    id: item.wardId,
    label: item.name,
  }));

  const addressTypeOptions = addressTypes.map(item => ({
    id: item.addressTypeId,
    label: item.typeName,
  }));

  // =====================================
  // VALIDATION
  // =====================================

  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    if (!form.Name.trim()) {
      newErrors.Name = t(
        'addCitizen.validation.nameRequired',
      );
    }

    if (!form.Mobile.trim()) {
      newErrors.Mobile = t(
        'addCitizen.validation.mobileRequired',
      );
    } else if (!/^[6-9]\d{9}$/.test(form.Mobile.trim())) {
      newErrors.Mobile = t(
        'addCitizen.validation.mobileInvalid',
      );
    }

    if (
      form.Email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.Email.trim())
    ) {
      newErrors.Email = t(
        'addCitizen.validation.emailInvalid',
      );
    }

    // Ward selection is optional.
    // Uncomment this validation if Ward becomes mandatory.
    // if (!form.WardId) {
    //   newErrors.WardId = t('addCitizen.validation.wardRequired');
    // }

    if (!form.AddressLine1.trim()) {
      newErrors.AddressLine1 = t(
        'addCitizen.validation.addressRequired',
      );
    }

    if (
      form.Pincode.trim() &&
      !/^\d{6}$/.test(form.Pincode.trim())
    ) {
      newErrors.Pincode = t(
        'addCitizen.validation.pincodeInvalid',
      );
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // =====================================
  // SUBMIT CITIZEN
  // =====================================

  const handleSubmit = async () => {
    setMessage('');
    setMessageType('');

    if (!validateForm()) {
      setMessage(t('addCitizen.validation.correctFields'));
      setMessageType('error');
      return;
    }

    try {
      setSaving(true);

      if (isEditMode) {
        const citizenId = Number(
          getField(editCitizen, 'citizenId', 'CitizenId', 'id', 'Id'),
        );

        const addressId = Number(
          getField(editCitizen, 'addressId', 'AddressId'),
        );

        if (!Number.isInteger(citizenId) || citizenId <= 0) {
          throw new Error('Citizen ID is missing or invalid.');
        }

        if (!Number.isInteger(addressId) || addressId <= 0) {
          throw new Error('Address ID is missing or invalid.');
        }

        // =====================================
        // 1. UPDATE CITIZEN
        // =====================================

        const citizenFormData = new FormData();

        citizenFormData.append('Name', form.Name.trim());
        citizenFormData.append('NameMr', form.NameMr.trim());
        citizenFormData.append('Mobile', form.Mobile.trim());
        citizenFormData.append('Email', form.Email.trim());
        citizenFormData.append('CityId', String(CITY_ID));
        citizenFormData.append('AddressId', String(addressId));
        citizenFormData.append(
          'PreferredLanguage',
          form.PreferredLanguage,
        );
        citizenFormData.append('IsActive', String(form.CitizenStatus));

        if (form.WardId !== null) {
          citizenFormData.append('WardId', String(form.WardId));
        }

        if (form.ProfilePhoto?.uri) {
          citizenFormData.append(
            'ProfilePhoto',
            {
              uri: form.ProfilePhoto.uri,
              name: form.ProfilePhoto.name || 'profile.jpg',
              type: form.ProfilePhoto.type || 'image/jpeg',
            } as any,
          );
        }

        console.log('Updating Citizen:', citizenId);

        await citizenApi.updateCitizen(citizenId, citizenFormData);

        console.log('Citizen updated successfully.');

        // =====================================
        // 2. UPDATE ADDRESS
        // =====================================

        const addressPayload = {
          AddressLine1: form.AddressLine1.trim(),
          AddressLine2: form.AddressLine2.trim(),
          AddressType: form.AddressType,
          IsDefault: form.IsDefault,
          CityId: CITY_ID,
          Pincode: form.Pincode.trim(),
          IsActive: form.AddressStatus,
        };

        console.log('Updating Address:', addressId);
        console.log('Address Payload:', addressPayload);

        await addressService.updateAddress(addressId, addressPayload);

        console.log('Address updated successfully.');

        setMessage(t('addCitizen.messages.successUpdated'));
        setMessageType('success');

        setTimeout(() => {
          navigation.goBack();
        }, 800);
      } else {
        const result = await citizenApi.createCitizenWithAddress(
          form,
          CITY_ID,
        );

        console.log('Citizen Created:', result);

        setMessage(t('addCitizen.messages.successCreated'));
        setMessageType('success');

        setForm(initialForm);
        setErrors({});
      }
    } catch (error: any) {
      console.log('========== CITIZEN SUBMIT ERROR ==========');
      console.log('Error Message:', error?.message);
      console.log('Status Code:', error?.response?.status);

      console.log(
        'API Error Response:',
        JSON.stringify(error?.response?.data, null, 2),
      );

      console.log('Request URL:', error?.config?.url);
      console.log('Request Method:', error?.config?.method);
      console.log('==========================================');

      // Prefer server message when available.
      // Otherwise show localized fallback message.
      const errorData = error?.response?.data;

      const errorMessage =
        errorData?.message ||
        errorData?.title ||
        (typeof errorData === 'string' ? errorData : null) ||
        t('addCitizen.messages.submitError');

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // SCREEN UI
  // =====================================

  return (
    <ScreenContainer>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <MnpAppHeader
          title={
            isEditMode
              ? t('addCitizen.editTitle')
              : t('addCitizen.title')
          }
          subtitle={
            isEditMode
              ? t('addCitizen.editSubtitle')
              : t('addCitizen.subtitle')
          }
          showBackButton
          onBackPress={() => navigation.goBack()}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}>

          {/* CITIZEN INFORMATION */}

          <MnpCard>
            <MnpSectionTitle
              title={t('addCitizen.citizenInformation')}
              subtitle={t('addCitizen.citizenSubtitle')}
            />

            {/* PROFILE PHOTO */}

            <MnpPhotoPicker
              uri={form.ProfilePhoto?.uri}
              fileName={form.ProfilePhoto?.name}
              onGalleryPress={handleChooseGallery}
              onCameraPress={handleOpenCamera}
              onRemovePress={handleRemovePhoto}
            />

            {/* PERSONAL DETAILS */}

            <MnpTextInput
              label={t('addCitizen.fullNameEnglish')}
              required
              value={form.Name}
              onChangeText={value => updateField('Name', value)}
              placeholder={t('addCitizen.enterFullName')}
              error={errors.Name}
              autoCapitalize="words"
            />

            <MnpTextInput
              label={t('addCitizen.fullNameMarathi')}
              value={form.NameMr}
              onChangeText={value => updateField('NameMr', value)}
              placeholder={t('addCitizen.enterMarathiName')}
              error={errors.NameMr}
            />

            <MnpTextInput
              label={t('addCitizen.mobile')}
              required
              value={form.Mobile}
              onChangeText={value => updateField('Mobile', value)}
              placeholder={t('addCitizen.enterMobile')}
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.Mobile}
            />

            <MnpTextInput
              label={t('addCitizen.email')}
              value={form.Email}
              onChangeText={value => updateField('Email', value)}
              placeholder={t('addCitizen.enterEmail')}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.Email}
            />

            {/* WARD DROPDOWN */}

            <MnpSelectModal
              label={t('addCitizen.ward')}
              options={wardOptions}
              selectedValue={form.WardId}
              onSelect={value =>
                updateField('WardId', Number(value))
              }
              placeholder={t('addCitizen.selectWard')}
              loading={loadingWards}
            />

            {/* PREFERRED LANGUAGE */}

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                {t('addCitizen.preferredLanguage')}
              </Text>

              <View style={styles.languageRow}>
                <Pressable
                  onPress={() =>
                    updateField('PreferredLanguage', 'mr')
                  }
                  style={[
                    styles.languageButton,
                    form.PreferredLanguage === 'mr' &&
                      styles.selectedLanguage,
                  ]}>
                  <Text
                    style={[
                      styles.languageText,
                      form.PreferredLanguage === 'mr' &&
                        styles.selectedLanguageText,
                    ]}>
                    {t('addCitizen.marathi')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    updateField('PreferredLanguage', 'en')
                  }
                  style={[
                    styles.languageButton,
                    form.PreferredLanguage === 'en' &&
                      styles.selectedLanguage,
                  ]}>
                  <Text
                    style={[
                      styles.languageText,
                      form.PreferredLanguage === 'en' &&
                        styles.selectedLanguageText,
                    ]}>
                    {t('addCitizen.english')}
                  </Text>
                </Pressable>
              </View>
            </View>
          </MnpCard>

          {/* ADDRESS INFORMATION */}

          <MnpCard>
            <MnpSectionTitle
              title={t('addCitizen.addressInformation')}
              subtitle={t('addCitizen.addressSubtitle')}
            />

            <MnpTextInput
              label={t('addCitizen.addressLine1')}
              required
              value={form.AddressLine1}
              onChangeText={value =>
                updateField('AddressLine1', value)
              }
              placeholder={t('addCitizen.enterAddressLine1')}
              error={errors.AddressLine1}
            />

            <MnpTextInput
              label={t('addCitizen.addressLine2')}
              value={form.AddressLine2}
              onChangeText={value =>
                updateField('AddressLine2', value)
              }
              placeholder={t('addCitizen.enterAddressLine2')}
              multiline
            />

            {/* ADDRESS TYPE DROPDOWN */}

            <MnpSelectModal
              label={t('addCitizen.addressType')}
              options={addressTypeOptions}
              selectedValue={form.AddressType}
              onSelect={value =>
                updateField('AddressType', Number(value))
              }
              placeholder={t('addCitizen.selectAddressType')}
              loading={loadingAddressTypes}
              error={errors.AddressType}
            />

            <MnpTextInput
              label={t('addCitizen.pincode')}
              value={form.Pincode}
              onChangeText={value =>
                updateField('Pincode', value)
              }
              placeholder={t('addCitizen.enterPincode')}
              keyboardType="numeric"
              maxLength={6}
              error={errors.Pincode}
            />

            {/* DEFAULT ADDRESS */}

            <MnpSwitchRow
              title={t('addCitizen.defaultAddress')}
              subtitle={t('addCitizen.defaultAddressSubtitle')}
              value={form.IsDefault}
              onValueChange={value =>
                updateField('IsDefault', value)
              }
            />

            {/* ADDRESS STATUS */}

            <MnpSwitchRow
              title={t('addCitizen.addressStatus')}
              subtitle={t('addCitizen.activeInactive')}
              value={form.AddressStatus}
              onValueChange={value =>
                updateField('AddressStatus', value)
              }
            />
          </MnpCard>

          {/* API MESSAGE */}

          {!!message && (
            <MnpMessage
              message={message}
              type={messageType === 'success' ? 'success' : 'error'}
            />
          )}

          {/* SAVE BUTTON */}

          <MnpButton
            title={
              isEditMode
                ? t('addCitizen.updateCitizen')
                : t('addCitizen.saveCitizen')
            }
            onPress={handleSubmit}
            loading={saving}
            disabled={saving}
          />

          <View style={styles.bottomSpace} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

// =========================================
// STYLES
// =========================================

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
  },

  fieldContainer: {
    marginBottom: spacing.md,
  },

  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.slateText,
    marginBottom: spacing.xs,
  },

  languageRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  languageButton: {
    flex: 1,
    minHeight: controlSize.touchTarget,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },

  selectedLanguage: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },

  languageText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
  },

  selectedLanguageText: {
    color: colors.primary,
  },

  bottomSpace: {
    height: spacing.lg - spacing.xs,
  },
});
