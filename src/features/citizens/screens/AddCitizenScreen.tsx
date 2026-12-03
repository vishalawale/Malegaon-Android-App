import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import {
  ChevronLeft,
  Check,
  MapPin,
  RefreshCw,
} from 'lucide-react-native';

import {useNavigation} from '@react-navigation/native';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpCard} from '@shared/components/MnpCard';
import{MnpAppHeader} from '@shared/components/MnpAppHeader';


import {MnpSurveyField,MnpSurveySelect} from '@shared/components/MnpSurveyField';
import {colors, spacing, radius} from '@shared/theme';

type SurveyForm = {
  name: string;
  nameMr: string;
  mobile: string;
  aadhaarLast4: string;
  ward: string;
  plotNo: string;
  propertyCategory: string;
  address: string;
  propertyType: string;
  builtUpArea: string;
  propertyTax: string;
  waterConnection: string;
  latitude: string;
  longitude: string;
};

const initialForm: SurveyForm = {
  name: '',
  nameMr: '',
  mobile: '',
  aadhaarLast4: '',
  ward: '',
  plotNo: '',
  propertyCategory: '',
  address: '',
  propertyType: '',
  builtUpArea: '',
  propertyTax: '',
  waterConnection: '',
  latitude: '',
  longitude: '',
};

const wardOptions = [
  'Ward 01',
  'Ward 02',
  'Ward 03',
  'Ward 04',
  'Ward 05',
];

const propertyCategoryOptions = [
  'Residential (RCC)',
  'Residential (Non-RCC)',
  'Commercial',
  'Industrial',
  'Other',
];

const propertyTypeOptions = [
  'Residential',
  'Commercial',
  'Industrial',
  'Mixed Use',
];

const waterOptions = [
  'Available',
  'Not Available',
];

export const AddCitizenScreen = () => {
  const navigation = useNavigation();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SurveyForm>(initialForm);

  const updateField = (
    key: keyof SurveyForm,
    value: string,
  ) => {
    setForm(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleNext = () => {
    setStep(2);
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      navigation.goBack();
    }
  };

  const handleSubmit = () => {
    // इथे तुझी Citizen Register API connect कर.
    // API ला पाठवण्यासाठी form object तयार आहे.
    // console.log(form);
  };

  return (
    <ScreenContainer>
      <View style={styles.screen}>
        {/* Header */}
      <MnpAppHeader

  title="नवीन नागरिक नोंदणी"
  subtitle="Add Citizen"
/>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}>
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              Add New Citizen
            </Text>

            <Text style={styles.headerSubtitle}>
              Nagar Panchayat Malegaon Bk. • Field Entry
            </Text>
          </View>

          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>
              Step {step} of 2
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">

          {/* Step Tabs */}
          <View style={styles.stepTabs}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStep(1)}
              style={[
                styles.stepTab,
                step === 1 && styles.activeStepTab,
              ]}>
              <Text
                style={[
                  styles.stepTabTitle,
                  step === 1 && styles.activeStepTabText,
                ]}>
                1. CITIZEN INFO
              </Text>

              <Text
                style={[
                  styles.stepTabSubtitle,
                  step === 1 && styles.activeStepTabText,
                ]}>
                Name, Mobile & Ward
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setStep(2)}
              style={[
                styles.stepTab,
                step === 2 && styles.activeStepTab,
              ]}>
              <Text
                style={[
                  styles.stepTabTitle,
                  step === 2 && styles.activeStepTabText,
                ]}>
                2. PROPERTY & GIS
              </Text>

              <Text
                style={[
                  styles.stepTabSubtitle,
                  step === 2 && styles.activeStepTabText,
                ]}>
                Plot, Tax & GPS Tag
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Card */}
          <MnpCard style={styles.formCard}>
            {step === 1 ? (
              <>
                <MnpSurveyField
                  label="Full Name (English) *"
                  value={form.name}
                  placeholder="e.g. Santosh Ramchandra Mane"
                  onChangeText={value =>
                    updateField('name', value)
                  }
                />

                <MnpSurveyField
                  label="पूर्ण नाव (मराठी)"
                  value={form.nameMr}
                  placeholder="उदा. संतोष रामचंद्र माने"
                  onChangeText={value =>
                    updateField('nameMr', value)
                  }
                />

                <View style={styles.row}>
                  <MnpSurveyField
                    label="Mobile Number *"
                    value={form.mobile}
                    placeholder="98230 XXXXX"
                    keyboardType="phone-pad"
                    onChangeText={value =>
                      updateField('mobile', value)
                    }
                  />

                  <MnpSurveyField
                    label="Aadhaar Last 4"
                    value={form.aadhaarLast4}
                    placeholder="Last 4 digits"
                    keyboardType="numeric"
                    onChangeText={value =>
                      updateField('aadhaarLast4', value)
                    }
                  />
                </View>

                <View style={styles.row}>
                  <MnpSurveySelect
                    label="Assigned Ward"
                    value={form.ward}
                    placeholder="Select Ward"
                    options={wardOptions}
                    onSelect={value =>
                      updateField('ward', value)
                    }
                  />

                  <MnpSurveyField
                    label="Plot / House No."
                    value={form.plotNo}
                    placeholder="P-452/A"
                    onChangeText={value =>
                      updateField('plotNo', value)
                    }
                  />
                </View>

                <MnpSurveySelect
                  label="Property Category"
                  value={form.propertyCategory}
                  placeholder="Select Property Category"
                  options={propertyCategoryOptions}
                  onSelect={value =>
                    updateField('propertyCategory', value)
                  }
                />

                <MnpSurveyField
                  label="Landmark / Street Address"
                  value={form.address}
                  placeholder="Near Fort Gate, Malegaon Bk."
                  onChangeText={value =>
                    updateField('address', value)
                  }
                />
              </>
            ) : (
              <>
                <MnpSurveyField
                  label="Plot / House No. *"
                  value={form.plotNo}
                  placeholder="P-452/A"
                  onChangeText={value =>
                    updateField('plotNo', value)
                  }
                />

                <MnpSurveySelect
                  label="Property Category"
                  value={form.propertyCategory}
                  placeholder="Select Property Category"
                  options={propertyCategoryOptions}
                  onSelect={value =>
                    updateField('propertyCategory', value)
                  }
                />

                <MnpSurveySelect
                  label="Property Type"
                  value={form.propertyType}
                  placeholder="Select Property Type"
                  options={propertyTypeOptions}
                  onSelect={value =>
                    updateField('propertyType', value)
                  }
                />

                <View style={styles.row}>
                  <MnpSurveyField
                    label="Built-up Area"
                    value={form.builtUpArea}
                    placeholder="Area in sq. ft."
                    keyboardType="numeric"
                    onChangeText={value =>
                      updateField('builtUpArea', value)
                    }
                  />

                  <MnpSurveyField
                    label="Property Tax"
                    value={form.propertyTax}
                    placeholder="Tax amount"
                    keyboardType="numeric"
                    onChangeText={value =>
                      updateField('propertyTax', value)
                    }
                  />
                </View>

                <MnpSurveySelect
                  label="Water Connection"
                  value={form.waterConnection}
                  placeholder="Select Connection Status"
                  options={waterOptions}
                  onSelect={value =>
                    updateField('waterConnection', value)
                  }
                />

                <MnpSurveyField
                  label="Landmark / Street Address"
                  value={form.address}
                  placeholder="Enter property address"
                  onChangeText={value =>
                    updateField('address', value)
                  }
                />

                {/* GPS Section */}
                <View style={styles.gpsCard}>
                  <View style={styles.gpsInfo}>
                    <View style={styles.gpsTitleRow}>
                      <MapPin
                        size={16}
                        color="#047857"
                      />

                      <Text style={styles.gpsTitle}>
                        GPS COORDINATES
                      </Text>
                    </View>

                    <Text style={styles.gpsCoordinates}>
                      {form.latitude && form.longitude
                        ? `${form.latitude}° N, ${form.longitude}° E`
                        : 'GPS coordinates not captured'}
                    </Text>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.refreshGpsButton}
                    onPress={() => {
                      // GPS location functionality इथे connect कर.
                    }}>
                    <RefreshCw
                      size={14}
                      color="#FFFFFF"
                    />

                    <Text style={styles.refreshGpsText}>
                      Refresh GPS
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </MnpCard>

          {/* Bottom Button */}
          {step === 1 ? (
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.primaryButton}
              onPress={handleNext}>
              <Text style={styles.primaryButtonText}>
                Continue to Property & GIS
              </Text>
            </TouchableOpacity>
          ) : (
            <View>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.primaryButton}
                onPress={handleSubmit}>
                <Check
                  size={19}
                  color="#FFFFFF"
                />

                <Text style={styles.primaryButtonText}>
                  Save & Register Citizen Record
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.backStepButton}
                onPress={() => setStep(1)}>
                <Text style={styles.backStepText}>
                  Back to Citizen Info
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  header: {
    backgroundColor: '#203F91',
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  headerTextContainer: {
    flex: 1,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  headerSubtitle: {
    fontSize: 11,
    color: '#DCE6FF',
    marginTop: 4,
  },

  stepBadge: {
    backgroundColor: 'rgba(212,175,55,0.18)',
    borderColor: '#D4AF37',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  stepBadgeText: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '700',
  },

  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 30,
  },

  stepTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },

  stepTab: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 11,
  },

  activeStepTab: {
    borderColor: '#203F91',
    backgroundColor: '#F1F5FF',
  },

  stepTabTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },

  stepTabSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 5,
  },

  activeStepTabText: {
    color: '#203F91',
  },

  formCard: {
    padding: 17,
    borderRadius: 22,
    marginBottom: 14,
  },

  row: {
    flexDirection: 'row',
    gap: 12,
  },

  gpsCard: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 17,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },

  gpsInfo: {
    flex: 1,
  },

  gpsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  gpsTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#047857',
  },

  gpsCoordinates: {
    fontSize: 13,
    fontWeight: '700',
    color: '#064E3B',
    marginTop: 7,
  },

  refreshGpsButton: {
    backgroundColor: '#047857',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 8,
  },

  refreshGpsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  primaryButton: {
    minHeight: 54,
    backgroundColor: '#244FD1',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 15,
    elevation: 3,
  },

  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  backStepButton: {
    alignItems: 'center',
    paddingVertical: 15,
  },

  backStepText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#203F91',
  },
});