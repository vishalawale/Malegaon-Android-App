
import React, {useCallback, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';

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
  const {t} = useTranslation();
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

      Alert.alert(t('common.error'), t('addWaterConnection.messages.loadTariffsError'));
    } finally {
      setLoadingTariffs(false);
    }
  }, [t]);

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
        label: String(name ?? t('addWaterConnection.labels.unknownTariff')),
      };
    })
    .filter(
      item => Number.isFinite(Number(item.id)) && Number(item.id) > 0,
    );

  // Save Water Connection
  const handleSave = async () => {
    if (!consumer?.waterConsumerId) {
      Alert.alert(t('addWaterConnection.validation.requiredTitle'), t('addWaterConnection.validation.consumerMissing'));
      return;
    }

    if (!form.connectionNumber.trim()) {
      Alert.alert(t('addWaterConnection.validation.requiredTitle'), t('addWaterConnection.validation.connectionNumberRequired'));
      return;
    }

    if (!form.connectionType.trim()) {
      Alert.alert(t('addWaterConnection.validation.requiredTitle'), t('addWaterConnection.validation.connectionTypeRequired'));
      return;
    }

    if (!form.connectionAddress.trim()) {
      Alert.alert(t('addWaterConnection.validation.requiredTitle'), t('addWaterConnection.validation.connectionAddressRequired'));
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
          t('common.success'),
          t('addWaterConnection.messages.createSuccess'),
          [
            {
              text: t('common.submit'),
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
        t('addWaterConnection.messages.createFailedTitle'),
        error?.response?.data?.message ??
          error?.response?.data?.title ??
          t('addWaterConnection.messages.createError'),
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
          title={t('addWaterConnection.missingConsumer.title')}
          subtitle={t('addWaterConnection.missingConsumer.subtitle')}
        />

        <Text style={styles.errorText}>
          {t('addWaterConnection.missingConsumer.message')}
        </Text>

        <MnpButton
          title={t('common.back')}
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
            title={t('addWaterConnection.sections.consumerDetails')}
            subtitle={t('addWaterConnection.sections.consumerDetailsSubtitle')}
          />

          <Text style={styles.label}>{t('addWaterConnection.fields.waterConsumer')}</Text>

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
            {t('addWaterConnection.fields.waterTariff')}
          </Text>

          <MnpDropdown
            label=""
            options={[
              {
                id: '',
                label: t('addWaterConnection.placeholders.selectTariffOptional'),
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
                ? t('addWaterConnection.placeholders.loadingTariffs')
                : t('addWaterConnection.placeholders.selectTariff')
            }
            loading={loadingTariffs}
          />

          {/* Connection Information */}
          <MnpSectionTitle
            title={t('addWaterConnection.sections.connectionInformation')}
            subtitle={t('addWaterConnection.sections.connectionInformationSubtitle')}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.connectionNumber')}
            value={form.connectionNumber}
            onChangeText={value =>
              updateField('connectionNumber', value)
            }
            editable={false}
          />

          <Text style={styles.label}>
            {t('addWaterConnection.fields.connectionType')}
          </Text>

          <MnpDropdown
            label=""
            options={[
              {id: 'Domestic', label: t('addWaterConnection.options.connectionType.domestic')},
              {id: 'Commercial', label: t('addWaterConnection.options.connectionType.commercial')},
              {id: 'Industrial', label: t('addWaterConnection.options.connectionType.industrial')},
            ]}
            selectedValue={form.connectionType}
            onSelect={value =>
              updateField('connectionType', String(value))
            }
            placeholder={t('addWaterConnection.placeholders.selectConnectionType')}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.connectionAddress')}
            value={form.connectionAddress}
            onChangeText={value =>
              updateField('connectionAddress', value)
            }
            placeholder={t('addWaterConnection.placeholders.connectionAddress')}
            multiline
            numberOfLines={4}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.connectionDate')}
            value={form.connectionDate}
            onChangeText={value =>
              updateField('connectionDate', value)
            }
            placeholder={t('addWaterConnection.placeholders.dateFormat')}
          />

          <Text style={styles.label}>
            {t('addWaterConnection.fields.connectionStatus')}
          </Text>

          <MnpDropdown
            label=""
            options={[
              {id: 'Pending', label: t('addWaterConnection.options.status.pending')},
              {id: 'Active', label: t('addWaterConnection.options.status.active')},
              {id: 'Disconnected', label: t('addWaterConnection.options.status.disconnected')},
            ]}
            selectedValue={form.connectionStatus}
            onSelect={value =>
              updateField('connectionStatus', String(value))
            }
            placeholder={t('addWaterConnection.placeholders.selectStatus')}
          />

          {/* Meter Details */}
          <MnpSectionTitle
            title={t('addWaterConnection.sections.meterDetails')}
            subtitle={t('addWaterConnection.sections.meterDetailsSubtitle')}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.meterNumber')}
            value={form.meterNumber}
            onChangeText={value =>
              updateField('meterNumber', value)
            }
            placeholder={t('addWaterConnection.placeholders.meterNumber')}
          />

          <View style={styles.checkboxRow}>
            <Text style={styles.label}>{t('addWaterConnection.fields.meterInstalled')}</Text>

            <Text
              style={styles.toggle}
              onPress={() =>
                updateField(
                  'meterInstalled',
                  !form.meterInstalled,
                )
              }>
              {form.meterInstalled ? t('addWaterConnection.options.yes') : t('addWaterConnection.options.no')}
            </Text>
          </View>

          {/* Additional Information */}
          <MnpSectionTitle
            title={t('addWaterConnection.sections.additionalInformation')}
            subtitle={t('addWaterConnection.sections.additionalInformationSubtitle')}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.disconnectionDate')}
            value={form.disconnectionDate}
            onChangeText={value =>
              updateField('disconnectionDate', value)
            }
            placeholder={t('addWaterConnection.placeholders.dateFormat')}
          />

          <MnpSurveyField
            label={t('addWaterConnection.fields.remarks')}
            value={form.remarks}
            onChangeText={value =>
              updateField('remarks', value)
            }
            placeholder={t('addWaterConnection.placeholders.remarks')}
            multiline
            numberOfLines={3}
          />

          {/* Buttons */}
          <View style={styles.actions}>
            <View style={styles.button}>
              <MnpButton
                title={t('common.cancel')}
                variant="outline"
                onPress={handleCancel}
                disabled={saving}
              />
            </View>

            <View style={styles.button}>
              <MnpButton
                title={t('addWaterConnection.buttons.save')}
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
        title={t('addWaterConnection.header.title')}
        subtitle={t('addWaterConnection.header.subtitle')}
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
