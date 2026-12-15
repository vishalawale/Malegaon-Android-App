
import React, {useCallback, useEffect, useState} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import {useNavigation, useRoute} from '@react-navigation/native';

import {
  ScreenContainer,
  MnpAppHeader,
  MnpCard,
  MnpSectionTitle,
  MnpSurveyField,
  MnpDropdown,
  MnpButton,
  type DropdownOption,
} from '@shared/components';

import {waterConnectionApi} from '../services/waterConnectionApi';
import {colors, radius, spacing, typography} from '@shared/theme';

import type {
  WaterConnectionCreateRequest,
  WaterTariff,
} from '../models/waterConnectionTypes';

export type ConsumerParam = {
  waterConsumerId: number;
  consumerNumber: string;
  fullName: string;
};

type FormState = {
  connectionNumber: string;
  connectionType: string;
  connectionAddress: string;
  connectionDate: string;
  waterTariffId: number | null;
  meterNumber: string;
  meterInstalled: boolean;
  connectionStatus: string;
  disconnectionDate: string;
  remarks: string;
  isActive: boolean;
};

type AddWaterConnectionScreenProps = {
  consumer?: ConsumerParam;
  embedded?: boolean;
  onCancel?: () => void;
  onCreated?: () => void;
};

const generateConnectionNumber = () => {
  const now = new Date();

  return `WC-${now.getFullYear()}-${Date.now()
    .toString()
    .slice(-8)}`;
};

const getList = (response: any): any[] => {
  let data = response?.data ?? response?.Data ?? response;

  data = data?.data ?? data?.Data ?? data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.Items)) {
    return data.Items;
  }

  if (Array.isArray(data?.records)) {
    return data.records;
  }

  if (Array.isArray(data?.result)) {
    return data.result;
  }

  return [];
};

export const AddWaterConnectionScreen = ({
  consumer: consumerProp,
  embedded = false,
  onCancel,
  onCreated,
}: AddWaterConnectionScreenProps) => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const consumer: ConsumerParam | undefined =
    consumerProp ?? route.params?.consumer;

  const [tariffs, setTariffs] = useState<WaterTariff[]>([]);
  const [loadingTariffs, setLoadingTariffs] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState<FormState>({
    connectionNumber: generateConnectionNumber(),
    connectionType: 'Domestic',
    connectionAddress: '',
    connectionDate: new Date().toISOString().slice(0, 10),
    waterTariffId: null,
    meterNumber: '',
    meterInstalled: false,
    connectionStatus: 'Pending',
    disconnectionDate: '',
    remarks: '',
    isActive: true,
  });

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleCancel = () => {
    if (saving) {
      return;
    }

    if (onCancel) {
      onCancel();
    } else {
      navigation.goBack();
    }
  };

  // Load Water Tariffs
  const loadTariffs = useCallback(async () => {
    try {
      setLoadingTariffs(true);

      const response = await waterConnectionApi.getTariffs();

      const list = getList(response);

      setTariffs(
        list.filter((item: any) => {
          const isActive = item.isActive ?? item.IsActive;
          return isActive !== false;
        }),
      );
    } catch (error: any) {
      console.log('WATER TARIFF ERROR:', error);
      console.log(
        'TARIFF API RESPONSE:',
        error?.response?.data,
      );

      Alert.alert('Error', 'Unable to load water tariffs.');
    } finally {
      setLoadingTariffs(false);
    }
  }, []);

  useEffect(() => {
    loadTariffs();
  }, [loadTariffs]);

  // Convert API tariff data into MnpDropdown options
  const tariffOptions: DropdownOption[] = tariffs
    .map((item: any) => {
      const id =
        item.waterTariffId ??
        item.WaterTariffId ??
        item.id ??
        item.Id;

      const name =
        item.tariffName ??
        item.TariffName ??
        item.name ??
        item.Name;

      return {
        id: Number(id),
        label: String(name ?? 'Unknown Tariff'),
      };
    })
    .filter(
      item => Number.isFinite(Number(item.id)) && Number(item.id) > 0,
    );

  // Save Water Connection
  const handleSave = async () => {
    if (!consumer?.waterConsumerId) {
      Alert.alert('Required', 'Water Consumer is missing.');
      return;
    }

    if (!form.connectionNumber.trim()) {
      Alert.alert('Required', 'Connection Number is required.');
      return;
    }

    if (!form.connectionType.trim()) {
      Alert.alert('Required', 'Connection Type is required.');
      return;
    }

    if (!form.connectionAddress.trim()) {
      Alert.alert('Required', 'Connection Address is required.');
      return;
    }

    const payload: WaterConnectionCreateRequest = {
      waterConsumerId: consumer.waterConsumerId,
      waterTariffId: form.waterTariffId,
      connectionNumber: form.connectionNumber.trim(),
      connectionType: form.connectionType,
      connectionAddress: form.connectionAddress.trim(),

      connectionDate: form.connectionDate
        ? `${form.connectionDate}T00:00:00`
        : null,

      meterNumber: form.meterNumber.trim() || null,
      meterInstalled: form.meterInstalled,
      connectionStatus: form.connectionStatus || null,

      disconnectionDate: form.disconnectionDate
        ? `${form.disconnectionDate}T00:00:00`
        : null,

      remarks: form.remarks.trim() || null,
      isActive: form.isActive,
    };

    try {
      setSaving(true);

      const response = await waterConnectionApi.create(payload);

      console.log('WATER CONNECTION CREATED:', response);

      if (embedded && onCreated) {
        onCreated();
      } else {
        Alert.alert(
          'Success',
          'Water Connection created successfully.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ],
        );
      }
    } catch (error: any) {
      console.log('WATER CONNECTION ERROR:', error);
      console.log(
        'API ERROR RESPONSE:',
        error?.response?.data,
      );

      Alert.alert(
        'Create Failed',
        error?.response?.data?.message ??
          error?.response?.data?.title ??
          'Unable to create Water Connection.',
      );
    } finally {
      setSaving(false);
    }
  };

  // Consumer missing
  if (!consumer?.waterConsumerId) {
    const missingConsumerContent = (
      <MnpCard>
        <MnpSectionTitle
          title="Water Consumer Required"
          subtitle="Please select or create a Water Consumer first."
        />

        <Text style={styles.errorText}>
          Water Consumer details not found.
        </Text>

        <MnpButton
          title="Go Back"
          variant="outline"
          onPress={handleCancel}
        />
      </MnpCard>
    );

    if (embedded) {
      return (
        <View style={styles.embeddedContainer}>
          {missingConsumerContent}
        </View>
      );
    }

    return (
      <ScreenContainer>
        {missingConsumerContent}
      </ScreenContainer>
    );
  }

  // Form Content
  const formContent = (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <MnpCard>
          {/* Consumer Details */}
          <MnpSectionTitle
            title="ग्राहकाची माहिती (Consumer Details)"
            subtitle="निवडलेल्या Water Consumer ची माहिती."
          />

          <Text style={styles.label}>Water Consumer</Text>

          <View style={styles.readOnly}>
            <Text style={styles.value}>
              {consumer.fullName}
            </Text>

            <Text style={styles.subValue}>
              {consumer.consumerNumber}
            </Text>
          </View>

          {/* Water Tariff */}
          <Text style={styles.label}>
            पाणी दरपत्रक (Water Tariff)
          </Text>

          <MnpDropdown
            label=""
            options={[
              {
                id: '',
                label: 'Select Tariff - Optional',
              },
              ...tariffOptions,
            ]}
            selectedValue={
              form.waterTariffId
                ? String(form.waterTariffId)
                : ''
            }
            onSelect={value =>
              updateField(
                'waterTariffId',
                value ? Number(value) : null,
              )
            }
            placeholder={
              loadingTariffs
                ? 'Loading tariffs...'
                : 'Select Tariff'
            }
            loading={loadingTariffs}
          />

          {/* Connection Information */}
          <MnpSectionTitle
            title="जोडणीची माहिती (Connection Information)"
            subtitle="Connection number, type and address."
          />

          <MnpSurveyField
            label="जोडणी क्रमांक (Connection Number)"
            value={form.connectionNumber}
            onChangeText={value =>
              updateField('connectionNumber', value)
            }
            editable={false}
          />

          <Text style={styles.label}>
            जोडणीचा प्रकार (Connection Type)
          </Text>

          <MnpDropdown
            label=""
            options={[
              {id: 'Domestic', label: 'Domestic'},
              {id: 'Commercial', label: 'Commercial'},
              {id: 'Industrial', label: 'Industrial'},
            ]}
            selectedValue={form.connectionType}
            onSelect={value =>
              updateField('connectionType', String(value))
            }
            placeholder="Select Connection Type"
          />

          <MnpSurveyField
            label="जोडणीचा पत्ता (Connection Address)"
            value={form.connectionAddress}
            onChangeText={value =>
              updateField('connectionAddress', value)
            }
            placeholder="Enter full connection address"
            multiline
            numberOfLines={4}
          />

          <MnpSurveyField
            label="जोडणी दिनांक (Connection Date)"
            value={form.connectionDate}
            onChangeText={value =>
              updateField('connectionDate', value)
            }
            placeholder="YYYY-MM-DD"
          />

          <Text style={styles.label}>
            जोडणी स्थिती (Connection Status)
          </Text>

          <MnpDropdown
            label=""
            options={[
              {id: 'Pending', label: 'Pending'},
              {id: 'Active', label: 'Active'},
              {id: 'Disconnected', label: 'Disconnected'},
            ]}
            selectedValue={form.connectionStatus}
            onSelect={value =>
              updateField('connectionStatus', String(value))
            }
            placeholder="Select Status"
          />

          {/* Meter Details */}
          <MnpSectionTitle
            title="मीटरची माहिती (Meter Details)"
            subtitle="Record the meter number and installation status."
          />

          <MnpSurveyField
            label="मीटर क्रमांक (Meter Number)"
            value={form.meterNumber}
            onChangeText={value =>
              updateField('meterNumber', value)
            }
            placeholder="Enter meter number"
          />

          <View style={styles.checkboxRow}>
            <Text style={styles.label}>Meter Installed</Text>

            <Text
              style={styles.toggle}
              onPress={() =>
                updateField(
                  'meterInstalled',
                  !form.meterInstalled,
                )
              }>
              {form.meterInstalled ? '☑ Yes' : '☐ No'}
            </Text>
          </View>

          {/* Additional Information */}
          <MnpSectionTitle
            title="अतिरिक्त माहिती (Additional Information)"
            subtitle="Optional disconnection date and remarks."
          />

          <MnpSurveyField
            label="Disconnection Date"
            value={form.disconnectionDate}
            onChangeText={value =>
              updateField('disconnectionDate', value)
            }
            placeholder="YYYY-MM-DD"
          />

          <MnpSurveyField
            label="Remarks"
            value={form.remarks}
            onChangeText={value =>
              updateField('remarks', value)
            }
            placeholder="Enter additional notes"
            multiline
            numberOfLines={3}
          />

          {/* Buttons */}
          <View style={styles.actions}>
            <View style={styles.button}>
              <MnpButton
                title="Cancel"
                variant="outline"
                onPress={handleCancel}
                disabled={saving}
              />
            </View>

            <View style={styles.button}>
              <MnpButton
                title="Save Connection"
                variant="primary"
                onPress={handleSave}
                loading={saving}
                disabled={saving}
              />
            </View>
          </View>
        </MnpCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  // Embedded Mode - Water Services section
  if (embedded) {
    return (
      <View style={styles.embeddedContainer}>
        {formContent}
      </View>
    );
  }

  // Standalone Navigation Screen
  return (
    <ScreenContainer>
      <MnpAppHeader
        title="Add Water Connection"
        subtitle="पाणी जोडणी नोंदणी"
        showBackButton
        onBackPress={handleCancel}
      />

      {formContent}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  embeddedContainer: {
    flex: 1,
    width: '100%',
  },

  content: {
    padding: 14,
    paddingBottom: 30,
  },

  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.slateText,
    marginTop: 12,
    marginBottom: spacing.xs,
  },

  readOnly: {
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.cardMuted,
  },

  value: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },

  subValue: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },

  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  toggle: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
    padding: spacing.sm,
  },

  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },

  button: {
    flex: 1,
  },

  errorText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    marginVertical: spacing.md,
  },
});
