import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchImageLibrary } from 'react-native-image-picker';
import { citizenApi } from '../service/citizenApi';
import { AddCitizenRequest } from '../types/citizenTypes';
import { useAuthStore } from '@features/auth/store/useAuthStore';
// Reusable Components
import { MnpAppHeader } from '../../../shared/components/MnpAppHeader';
import { MnpTextInput } from '../../../shared/components/MnpTextInput';
import { MnpButton } from '../../../shared/components/MnpButton';
import { MnpDropdown, DropdownOption } from '../../../shared/components/MnpDropdown';


const dummyCities: DropdownOption[] = [
  { id: 1, label: 'Malegaon' },
  { id: 2, label: 'Baramati' },
  { id: 3, label: 'Pune' },
];

// Dummy Ward Data
const dummyWards: DropdownOption[] = [
  { id: 1, label: 'प्रभाग १' },
  { id: 2, label: 'प्रभाग २' },
  { id: 3, label: 'प्रभाग ३' },
  { id: 4, label: 'प्रभाग ४' },
];

// Dummy Address Data
const dummyAddresses: DropdownOption[] = [
  { id: 1, label: 'शिवाजी नगर' },
  { id: 2, label: 'गांधी नगर' },
  { id: 3, label: 'सुभाष चौक' },
  { id: 4, label: 'स्टेशन रोड' },
];


export const AddCitizenScreen = ({ navigation }: any) => {
  const user = useAuthStore(state => state.user);
  const userId = user?.userId;
  // Form States
  const [name, setName] = useState('');
  const [nameMr, setNameMr] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<string>('mr');

  // Dropdown IDs
  // const [cityId, setCityId] = useState<number | null>(null);
  // const [wardId, setWardId] = useState<number | null>(null);
  // const [addressId, setAddressId] = useState<number | null>(null);

  const [cityId, setCityId] = useState<number | null>(1);
const [wardId, setWardId] = useState<number | null>(1);
const [addressId, setAddressId] = useState<number | null>(1);

  // Profile Photo State
  const [profilePhoto, setProfilePhoto] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  // Dropdown Lists (DropdownOption[] format: { id, label })
  // const [cities, setCities] = useState<DropdownOption[]>([]);
  // const [wards, setWards] = useState<DropdownOption[]>([]);
  // const [addresses, setAddresses] = useState<DropdownOption[]>([]);

  const [cities, setCities] = useState<DropdownOption[]>(dummyCities);
const [wards, setWards] = useState<DropdownOption[]>(dummyWards);
const [addresses, setAddresses] = useState<DropdownOption[]>(dummyAddresses);

  // Loading States
  // const [loadingData, setLoadingData] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const languageOptions: DropdownOption[] = [
    { id: 'mr', label: 'मराठी (Marathi)' },
    { id: 'en', label: 'English' },
    { id: 'hi', label: 'हिंदी (Hindi)' },
  ];

  // Dummy City Data

  // useEffect(() => {
  //   fetchDropdownData();
  // }, []);

//     const fetchDropdownData = async () => {
//     try {
//       setLoadingData(true);
//       const [citiesRes, wardsRes, addressesRes] = await Promise.all([
//         citizenApi.getCities(),
//         citizenApi.getWards(),
//         citizenApi.getAddresses(),
//       ]);

//       console.log('Cities:', JSON.stringify(citiesRes, null, 2));
// console.log('Wards:', JSON.stringify(wardsRes, null, 2));
// console.log('Addresses:', JSON.stringify(addressesRes, null, 2));

//       // १. शहर (City) साठी मराठी नाव आधी घेणे
//       const formattedCities: DropdownOption[] = (citiesRes || []).map((c: any, index: number) => ({
//         id: c.id ?? c.Id ?? c.cityId ?? c.CityId ?? index + 1,
//         label:
//           c.nameMr ||
//           c.NameMr ||
//           c.cityNameMr ||
//           c.CityNameMr ||
//           c.name ||
//           c.Name ||
//           c.cityName ||
//           `शहर ${index + 1}`,
//       }));

     

//       // २. प्रभाग (Ward) साठी मराठी नाव आधी घेणे
//       const formattedWards: DropdownOption[] = (wardsRes || []).map((w: any, index: number) => ({
//         id: w.id ?? w.Id ?? w.wardId ?? w.WardId ?? index + 1,
//         label:
//           w.nameMr ||
//           w.NameMr ||
//           w.wardNameMr ||
//           w.WardNameMr ||
//           w.name ||
//           w.Name ||
//           w.wardName ||
//           w.wardNumber ||
//           `प्रभाग ${index + 1}`,
//       }));

//       // ३. पत्ता (Address) साठी मराठी नाव आधी घेणे
//       const formattedAddresses: DropdownOption[] = (addressesRes || []).map((a: any, index: number) => ({
//         id: a.id ?? a.Id ?? a.addressId ?? a.AddressId ?? index + 1,
//         label:
//           a.nameMr ||
//           a.NameMr ||
//           a.addressMr ||
//           a.AddressMr ||
//           a.areaNameMr ||
//           a.name ||
//           a.Name ||
//           a.addressLine ||
//           `पत्ता ${index + 1}`,
//       }));

//       setCities(formattedCities);
//       setWards(formattedWards);
//       setAddresses(formattedAddresses);

//       // ४. पहिला आयटम डिफॉल्ट सेट करणे (असल्यास) - [0] इंडेक्ससह अचूक कोड
//       if (formattedCities.length > 0) setCityId(Number(formattedCities[0].id));
//       if (formattedWards.length > 0) setWardId(Number(formattedWards[0].id));
//       if (formattedAddresses.length > 0) setAddressId(Number(formattedAddresses[0].id));
//     }catch (error: any) {
//       Alert.alert(
//         `Error ${error?.response?.status || ''}`,
//         `URL: ${error?.config?.url}\nMsg: ${JSON.stringify(error?.response?.data || error?.message)}`
//       );
    
//     } finally {
//       setLoadingData(false);
//     }
//   };


  const handleSelectPhoto = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage || 'फोटो निवडता आला नाही');
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        setProfilePhoto({
          uri: asset.uri!,
          name: asset.fileName || 'profile.jpg',
          type: asset.type || 'image/jpeg',
        });
      }
    });
  };

  const handleSubmit = async () => {
    if (!userId) {
      Alert.alert('त्रुटी', 'User ID मिळाला नाही. कृपया पुन्हा Login करा.');
      return;
    }
    if (!name.trim() || !nameMr.trim() || !mobile.trim()) {
      Alert.alert('सूचना', 'कृपया नाव (इंग्रजी व मराठी) आणि मोबाईल नंबर भरा.');
      return;
    }

    if (mobile.length !== 10) {
      Alert.alert('सूचना', 'कृपया १० अंकी वैध मोबाईल नंबर टाका.');
      return;
    }

    if (!cityId || !wardId || !addressId) {
      Alert.alert('सूचना', 'कृपया शहर, प्रभाग (Ward) आणि पत्ता निवडा.');
      return;
    }

    const payload: AddCitizenRequest = {
      UserId: userId,
      CityId: cityId,
      Name: name.trim(),
      NameMr: nameMr.trim(),
      Mobile: mobile.trim(),
      Email: email.trim(),
      AddressId: addressId,
      WardId: wardId,
      PreferredLanguage: preferredLanguage,
      ProfilePhoto: profilePhoto,
    };

    try {
      setSubmitting(true);
      await citizenApi.addCitizen(payload);
      Alert.alert('यशस्वी', 'नागरिकाची नोंदणी यशस्वीरित्या पूर्ण झाली!', [
        { text: 'ठीक आहे', onPress: () => navigation?.goBack() },
      ]);
    } catch (error: any) {
      console.log('Add Citizen Status:', error?.response?.status);
      console.log('Add Citizen Error:', error?.response?.data);
      console.log('Error Message:', error?.message);

      const serverError = error?.response?.data;

      const errMsg =
        serverError?.message ||
        serverError?.title ||
        error?.message ||
        'नोंदणी करताना तांत्रिक अडचण आली.';

      Alert.alert('नोंदणी अयशस्वी', errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Reusable Header */}
      <MnpAppHeader
        title="नवीन नागरिक नोंदणी"
        subtitle="Add Citizen Details"
        showBackButton 
        
        // onBackPress={() => navigation?.goBack()}
      />

      {loadingData ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0066cc" />
          <Text style={styles.loadingText}>माहिती लोड होत आहे...</Text>
        </View>
       ): (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Photo Section */}
          <View style={styles.photoCard}>
            <TouchableOpacity onPress={handleSelectPhoto} style={styles.photoBox}>
              {profilePhoto ? (
                <Image source={{ uri: profilePhoto.uri }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.cameraIcon}>📷</Text>
                  <Text style={styles.photoPlaceholderText}>फोटो निवडा</Text>
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.photoHint}>नागरिकाचा स्पष्ट फोटो अपलोड करा</Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>
            <MnpTextInput
              label="पूर्ण नाव (इंग्रजी) *"
              placeholder="Enter full name in English "
              value={name}
              onChangeText={setName}
            />

            <MnpTextInput
              label="पूर्ण नाव (मराठी) *"
              placeholder="पूर्ण नाव मराठीत लिहा"
              value={nameMr}
              onChangeText={setNameMr}
            />

            <MnpTextInput
              label="मोबाईल नंबर *"
              placeholder="१० अंकी मोबाईल नंबर"
              keyboardType="phone-pad"
              maxLength={10}
              value={mobile}
              onChangeText={setMobile}
            />

            <MnpTextInput
              label="ईमेल (Email)"
              placeholder="example@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            {/* MnpDropdown with exact Props: options, selectedValue, onSelect, required */}
            <MnpDropdown
              label="शहर (City)"
              placeholder="शहर निवडा"
              required={true}
              options={cities}
              selectedValue={cityId}
              onSelect={(id: number) => setCityId(id)}
            />

            <MnpDropdown
              label="प्रभाग (Ward)"
              placeholder="प्रभाग निवडा"
              required={true}
              options={wards}
              selectedValue={wardId}
              onSelect={(id: number) => setWardId(id)}
            />

            <MnpDropdown
              label="पत्ता (Address)"
              placeholder="पत्ता निवडा"
              required={true}
              options={addresses}
              selectedValue={addressId}
              onSelect={(id: number) => setAddressId(id)}
            />

            <MnpDropdown
              label="पसंतीची भाषा (Preferred Language)"
              placeholder="भाषा निवडा"
              options={languageOptions}
              selectedValue={preferredLanguage}
              onSelect={(val: string) => setPreferredLanguage(val)}
            />
          </View>

          {/* Submit Button */}
          <View style={styles.buttonWrapper}>
            <MnpButton
              title={submitting ? 'माहिती सेव्ह होत आहे...' : 'नोंदणी पूर्ण करा (Save Citizen)'}
              onPress={handleSubmit}
              disabled={submitting}
              loading={submitting}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#475569',
    fontSize: 14,
  },
  photoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  photoBox: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#0066cc',
    borderStyle: 'dashed',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    alignItems: 'center',
  },
  cameraIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  photoPlaceholderText: {
    color: '#0066cc',
    fontSize: 12,
    fontWeight: '600',
  },
  photoHint: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 8,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
  },
  buttonWrapper: {
    marginTop: 22,
  },
});

