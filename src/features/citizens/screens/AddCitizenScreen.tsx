
import React, {useEffect, useState} from 'react';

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
import {colors, controlSize, radius, spacing, typography} from '@shared/theme';

import {citizenApi} from '../service/citizenApi';

import {
  AddCitizenForm,
  WardResponse,
  AddressTypeOption,
} from '../types/citizenTypes';

/**
 * Backend CitizenCreateDto requires CityId.
 * City field is hidden from the UI.
 * Confirm this ID with your backend configuration.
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

      setMessage('Unable to load citizen details.');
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
        response.errorMessage || 'Unable to select photo.',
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
      setMessage('Photo size must be less than 5 MB.');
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
      setMessage('Only JPG, PNG and WEBP images are allowed.');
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
          setMessage('Camera permission is required.');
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
      setMessage('Unable to open camera.');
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

      setMessage('Unable to load wards. Please try again.');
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

      setMessage(
        'Unable to load address types. Please try again.',
      );
      setMessageType('error');
    } finally {
      setLoadingAddressTypes(false);
    }
  };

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
      newErrors.Name = 'Please enter citizen name.';
    }

    if (!form.Mobile.trim()) {
      newErrors.Mobile = 'Please enter mobile number.';
    } else if (!/^[6-9]\d{9}$/.test(form.Mobile.trim())) {
      newErrors.Mobile =
        'Enter a valid 10-digit mobile number.';
    }

    if (
      form.Email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.Email.trim())
    ) {
      newErrors.Email = 'Enter a valid email address.';
    }

    // Ward selection is optional.
    // Uncomment this validation if Ward becomes mandatory.
    // if (!form.WardId) {
    //   newErrors.WardId = 'Please select a ward.';
    // }

    if (!form.AddressLine1.trim()) {
      newErrors.AddressLine1 = 'Address Line 1 is required.';
    }

    if (
      form.Pincode.trim() &&
      !/^\d{6}$/.test(form.Pincode.trim())
    ) {
      newErrors.Pincode = 'Pincode must contain 6 digits.';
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
      setMessage('Please correct the highlighted fields.');
      setMessageType('error');
      return;
    }

    try {
      setSaving(true);

      if (isEditMode) {
        const citizenId = getField(
          editCitizen,
          'citizenId',
          'CitizenId',
          'id',
          'Id',
        );

        const addressId = getField(
          editCitizen,
          'addressId',
          'AddressId',
        );

        const formData = new FormData();

        formData.append('Name', form.Name);
        formData.append('NameMr', form.NameMr);
        formData.append('Mobile', form.Mobile);
        formData.append('Email', form.Email);
        formData.append('WardId', String(form.WardId ?? ''));
        formData.append(
          'PreferredLanguage',
          form.PreferredLanguage,
        );
        formData.append('CityId', String(CITY_ID));
        formData.append('AddressId', String(addressId ?? ''));

        formData.append('AddressLine1', form.AddressLine1);
        formData.append('AddressLine2', form.AddressLine2);
        formData.append(
          'AddressType',
          String(form.AddressType ?? ''),
        );
        formData.append('Pincode', form.Pincode);
        formData.append('IsDefault', String(form.IsDefault));
        formData.append(
          'AddressStatus',
          String(form.AddressStatus),
        );

        if (form.ProfilePhoto?.uri) {
          formData.append('ProfilePhoto', {
            uri: form.ProfilePhoto.uri,
            name: form.ProfilePhoto.name || 'profile.jpg',
            type: form.ProfilePhoto.type || 'image/jpeg',
          } as any);
        }

        await citizenApi.updateCitizen(
          Number(citizenId),
          formData,
        );

        setMessage('Citizen updated successfully.');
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

        setMessage('Citizen registered successfully.');
        setMessageType('success');

        setForm(initialForm);
        setErrors({});
      }
    } 
    
    catch (error: any) {
  console.log('========== UPDATE CITIZEN ERROR ==========');
  console.log('Error Message:', error?.message);
  console.log('Status Code:', error?.response?.status);
  console.log(
    'API Error Response:',
    JSON.stringify(error?.response?.data, null, 2),
  );
  console.log('Request URL:', error?.config?.url);
  console.log('Request Method:', error?.config?.method);
  console.log('==========================================');

  const errorData = error?.response?.data;

  const errorMessage =
    errorData?.message ||
    errorData?.title ||
    (typeof errorData === 'string' ? errorData : null) ||
    error?.message ||
    'Unable to update citizen.';

  setMessage(errorMessage);
  setMessageType('error');
}
    finally {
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
          title={isEditMode ? 'Edit Citizen' : 'Add New Citizen'}
          subtitle={
            isEditMode
              ? 'Update Citizen Information'
              : 'Citizen Registration'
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
              title="Citizen Information"
              subtitle="नागरिकांची वैयक्तिक माहिती"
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
              label="Full Name (English)"
              required
              value={form.Name}
              onChangeText={value => updateField('Name', value)}
              placeholder="Enter full name"
              error={errors.Name}
              autoCapitalize="words"
            />

            <MnpTextInput
              label="पूर्ण नाव (मराठी)"
              value={form.NameMr}
              onChangeText={value => updateField('NameMr', value)}
              placeholder="पूर्ण नाव लिहा"
              error={errors.NameMr}
            />

            <MnpTextInput
              label="Mobile Number"
              required
              value={form.Mobile}
              onChangeText={value => updateField('Mobile', value)}
              placeholder="Enter 10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.Mobile}
            />

            <MnpTextInput
              label="Email Address"
              value={form.Email}
              onChangeText={value => updateField('Email', value)}
              placeholder="Enter email address"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.Email}
            />

            {/* WARD DROPDOWN */}

            <MnpSelectModal
              label="Ward (Optional)"
              options={wardOptions}
              selectedValue={form.WardId}
              onSelect={value =>
                updateField('WardId', Number(value))
              }
              placeholder="Select Ward"
              loading={loadingWards}
            />

            {/* PREFERRED LANGUAGE */}

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                Preferred Language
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
                    मराठी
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
                    English
                  </Text>
                </Pressable>
              </View>
            </View>
          </MnpCard>

          {/* ADDRESS INFORMATION */}

          <MnpCard>
            <MnpSectionTitle
              title="Address Information"
              subtitle="पत्त्याची माहिती"
            />

            <MnpTextInput
              label="Address Line 1"
              required
              value={form.AddressLine1}
              onChangeText={value =>
                updateField('AddressLine1', value)
              }
              placeholder="House number, street name"
              error={errors.AddressLine1}
            />

            <MnpTextInput
              label="Address Line 2"
              value={form.AddressLine2}
              onChangeText={value =>
                updateField('AddressLine2', value)
              }
              placeholder="Area, landmark (optional)"
              multiline
            />

            {/* ADDRESS TYPE DROPDOWN */}

            <MnpSelectModal
              label="Address Type"
              options={addressTypeOptions}
              selectedValue={form.AddressType}
              onSelect={value =>
                updateField('AddressType', Number(value))
              }
              placeholder="Select Address Type"
              loading={loadingAddressTypes}
              error={errors.AddressType}
            />

            <MnpTextInput
              label="Pincode"
              value={form.Pincode}
              onChangeText={value =>
                updateField('Pincode', value)
              }
              placeholder="Enter 6-digit pincode"
              keyboardType="numeric"
              maxLength={6}
              error={errors.Pincode}
            />

            {/* DEFAULT ADDRESS */}

            <MnpSwitchRow
              title="Default Address"
              subtitle="Set as citizen's default address"
              value={form.IsDefault}
              onValueChange={value => updateField('IsDefault', value)}
            />

            {/* ADDRESS STATUS */}

            <MnpSwitchRow
              title="Address Status"
              subtitle="Active / Inactive"
              value={form.AddressStatus}
              onValueChange={value => updateField('AddressStatus', value)}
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
            title={isEditMode ? 'Update Citizen' : 'Save & Register Citizen'}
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
