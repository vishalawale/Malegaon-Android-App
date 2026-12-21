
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
} from '@shared/components';

import {MnpButton} from '@shared/components/MnpButton';

import {
  MnpCitizenPicker,
  type CitizenOption,
} from '@shared/components/MnpCitizenPicker';

import {citizenApi} from '@features/citizens/service/citizenApi';

import {waterConsumerApi} from '@features/water/services/waterConsumerApi';
import {colors, controlSize, radius, spacing, typography} from '@shared/theme';

import type {
  WaterConsumerCreateRequest,
} from '@features/water/models/waterConsumerTypes';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type WaterConsumerForm = {
  consumerNumber: string;
  fullName: string;
  mobileNumber: string;
  email: string;
  citizenName: string;
  wardName: string;
  address: string;
  citizenId: number | null;
  wardId: number | null;
};

type ApiRecord = Record<string, unknown>;

export type WaterConsumerCreated = {
  waterConsumerId: number | null;
  citizenId: number | null;
  consumerNumber: string;
  fullName: string;
  mobileNumber: string | null;
  email: string | null;
  address: string;
  wardId: number | null;
  accountStatus: string;
};

type AddWaterConsumerScreenProps = {
  citizen?: unknown;
  embedded?: boolean;
  onConsumerCreated?: (consumer: WaterConsumerCreated) => void;
  onCancel?: () => void;
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const isRecord = (value: unknown): value is ApiRecord => {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
};

const getValue = (
  item: ApiRecord,
  keys: string[],
): unknown => {
  for (const key of keys) {
    const actualKey = Object.keys(item).find(
      itemKey => itemKey.toLowerCase() === key.toLowerCase(),
    );

    if (
      actualKey &&
      item[actualKey] !== undefined &&
      item[actualKey] !== null
    ) {
      return item[actualKey];
    }
  }

  return undefined;
};

const getString = (value: unknown): string => {
  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  return '';
};

const getNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const numberValue = Number(value);

  return Number.isFinite(numberValue) && numberValue > 0
    ? numberValue
    : null;
};

const extractList = (response: unknown): ApiRecord[] => {
  if (Array.isArray(response)) {
    return response.filter(isRecord);
  }

  if (!isRecord(response)) {
    return [];
  }

  const possibleKeys = [
    'items',
    'data',
    'citizens',
    'addresses',
    'records',
    'results',
    'result',
  ];

  for (const key of possibleKeys) {
    const value = getValue(response, [key]);

    if (Array.isArray(value)) {
      return value.filter(isRecord);
    }

    if (isRecord(value)) {
      const nested = extractList(value);

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
};

const extractConsumerId = (response: unknown): number | null => {
  if (!isRecord(response)) {
    return null;
  }

  const id = getNumber(
    getValue(response, [
      'waterConsumerId',
      'WaterConsumerId',
      'consumerId',
      'ConsumerId',
      'id',
      'Id',
    ]),
  );

  if (id) {
    return id;
  }

  for (const key of ['data', 'result', 'response', 'item']) {
    const nested = getValue(response, [key]);

    if (isRecord(nested)) {
      const nestedId = extractConsumerId(nested);

      if (nestedId) {
        return nestedId;
      }
    }
  }

  return null;
};

// --------------------------------------------------
// ADDRESS HELPERS
// --------------------------------------------------

const getAddressId = (address: ApiRecord): number | null => {
  return getNumber(
    getValue(address, [
      'addressId',
      'AddressId',
      'id',
      'Id',
    ]),
  );
};

const getAddressText = (address: ApiRecord): string => {
  const directAddress = getString(
    getValue(address, [
      'fullAddress',
      'FullAddress',
      'address',
      'Address',
    ]),
  );

  if (directAddress.trim()) {
    return directAddress.trim();
  }

  const parts = [
    getString(
      getValue(address, [
        'addressLine1',
        'AddressLine1',
        'houseNumber',
        'HouseNumber',
      ]),
    ),

    getString(
      getValue(address, [
        'addressLine2',
        'AddressLine2',
        'street',
        'Street',
      ]),
    ),

    getString(
      getValue(address, [
        'areaName',
        'AreaName',
        'area',
        'Area',
        'locality',
        'Locality',
      ]),
    ),

    getString(
      getValue(address, [
        'landmark',
        'Landmark',
      ]),
    ),
  ].filter(part => part.trim() !== '');

  if (parts.length > 0) {
    return parts.join(', ');
  }

  return getString(
    getValue(address, [
      'addressName',
      'AddressName',
      'name',
      'Name',
    ]),
  );
};

const findCitizenAddress = (
  addressRecords: ApiRecord[],
  addressId: number | null,
): string => {
  if (addressId === null) {
    return '';
  }

  const matchedAddress = addressRecords.find(
    address => getAddressId(address) === addressId,
  );

  return matchedAddress
    ? getAddressText(matchedAddress)
    : '';
};

const getCitizenDirectAddress = (
  citizen: ApiRecord,
): string => {
  const directAddress = getString(
    getValue(citizen, [
      'fullAddress',
      'FullAddress',
      'address',
      'Address',
      'addressLine1',
      'AddressLine1',
      'propertyAddress',
      'PropertyAddress',
    ]),
  );

  if (directAddress.trim()) {
    return directAddress.trim();
  }

  const nestedAddress = getValue(citizen, [
    'addressDetails',
    'AddressDetails',
    'addressInfo',
    'AddressInfo',
  ]);

  if (isRecord(nestedAddress)) {
    return getAddressText(nestedAddress);
  }

  return '';
};

// --------------------------------------------------
// CONSUMER NUMBER GENERATOR
// --------------------------------------------------

const generateConsumerNumber = (): string => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  const random = Math.floor(1000 + Math.random() * 9000);

  return `WC-${year}${month}${day}-${hours}${minutes}${seconds}-${random}`;
};

const createInitialForm = (): WaterConsumerForm => ({
  consumerNumber: generateConsumerNumber(),
  fullName: '',
  mobileNumber: '',
  email: '',
  citizenName: '',
  wardName: '',
  address: '',
  citizenId: null,
  wardId: null,
});

// --------------------------------------------------
// ERROR HELPER
// --------------------------------------------------

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!isRecord(error)) {
    return fallback;
  }

  const response = error.response;

  if (isRecord(response)) {
    const data = response.data;

    if (isRecord(data)) {
      const message =
        getString(data.message) ||
        getString(data.title) ||
        getString(data.detail);

      if (message) {
        return message;
      }
    }

    if (typeof data === 'string' && data.trim()) {
      return data;
    }
  }

  return (
    getString(error.message) ||
    fallback
  );
};

// --------------------------------------------------
// SCREEN
// --------------------------------------------------

export const AddWaterConsumerScreen = ({
  citizen: citizenProp,
  embedded = false,
  onConsumerCreated,
  onCancel,
}: AddWaterConsumerScreenProps) => {
  const {t} = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const selectedCitizen = citizenProp ?? route.params?.citizen;

  const [form, setForm] = useState<WaterConsumerForm>(
    createInitialForm,
  );

  const [citizens, setCitizens] = useState<CitizenOption[]>([]);
  const [addresses, setAddresses] = useState<ApiRecord[]>([]);

  const [loading, setLoading] = useState(false);
  const [citizenLoading, setCitizenLoading] = useState(false);

  // ------------------------------------------------
  // LOAD CITIZENS AND ADDRESSES
  // ------------------------------------------------

  const loadCitizens = useCallback(async (): Promise<void> => {
    try {
      setCitizenLoading(true);

      const [citizenResponse, addressResponse] = await Promise.all([
        citizenApi.getPaginatedCitizens({
          pageNumber: 1,
          pageSize: 100,
        }),
        citizenApi.getAddresses(),
      ]);

      console.log(
        'CITIZEN API RESPONSE:',
        JSON.stringify(citizenResponse, null, 2),
      );

      console.log(
        'ADDRESS API RESPONSE:',
        JSON.stringify(addressResponse, null, 2),
      );

      const citizenRecords = extractList(citizenResponse);
      const addressRecords = extractList(addressResponse);

      setAddresses(addressRecords);

      const mapped: CitizenOption[] = citizenRecords
        .map(item => {
          const citizenId = getNumber(
            getValue(item, [
              'citizenId',
              'citizenID',
              'id',
            ]),
          );

          const addressId = getNumber(
            getValue(item, [
              'addressId',
              'AddressId',
            ]),
          );

          const matchedAddress = findCitizenAddress(
            addressRecords,
            addressId,
          );

          const directAddress = getCitizenDirectAddress(item);

          return {
            citizenId: citizenId ?? 0,

            name: getString(
              getValue(item, [
                'name',
                'fullName',
              ]),
            ),

            mobile: getString(
              getValue(item, [
                'mobile',
                'mobileNumber',
              ]),
            ),

            email:
              getString(getValue(item, ['email'])) || null,

            wardId: getNumber(
              getValue(item, ['wardId', 'WardId']),
            ),

            wardName:
              getString(
                getValue(item, ['wardName', 'WardName']),
              ) || null,

            addressId,

            address:
              matchedAddress ||
              directAddress ||
              null,
          };
        })
        .filter(item => item.citizenId > 0);

      setCitizens(mapped);

      console.log('CITIZENS LOADED:', mapped.length);
    } catch (error: unknown) {
      console.log('CITIZEN / ADDRESS FETCH ERROR:', error);

      Alert.alert(
        t('common.error'),
        t('addWaterConsumer.messages.loadCitizensError'),
      );
    } finally {
      setCitizenLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadCitizens();
  }, [loadCitizens]);

  // ------------------------------------------------
  // UPDATE FORM
  // ------------------------------------------------

  const updateField = <K extends keyof WaterConsumerForm>(
    key: K,
    value: WaterConsumerForm[K],
  ): void => {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  };

  // ------------------------------------------------
  // APPLY SELECTED CITIZEN
  // ------------------------------------------------

  const applyCitizen = useCallback(
    async (citizen: CitizenOption): Promise<void> => {
      const selectedAddress = addresses.find(
        address => getAddressId(address) === citizen.addressId,
      );

      const initialAddress =
        (selectedAddress ? getAddressText(selectedAddress) : '') ||
        citizen.address ||
        '';

      setForm(previous => ({
        ...previous,
        citizenId: citizen.citizenId,
        citizenName: citizen.name,
        fullName: citizen.name,
        mobileNumber: citizen.mobile || '',
        email: citizen.email || '',
        wardId: citizen.wardId ?? null,
        wardName: citizen.wardName || '',
        address: initialAddress,
      }));

      try {
        const response = await citizenApi.getCitizenById(
          citizen.citizenId,
        );

        const detail = isRecord(response) ? response : {};

        // Some APIs return the citizen inside data.
        const nestedDetail = getValue(detail, ['data', 'result']);
        const citizenDetail = isRecord(nestedDetail)
          ? nestedDetail
          : detail;

        console.log(
          'SELECTED CITIZEN DETAILS:',
          JSON.stringify(citizenDetail, null, 2),
        );

        const detailAddressId = getNumber(
          getValue(citizenDetail, [
            'addressId',
            'AddressId',
          ]),
        );

        const detailAddress = findCitizenAddress(
          addresses,
          detailAddressId ?? citizen.addressId ?? null,
        );

        const directAddress = getCitizenDirectAddress(citizenDetail);

        const finalAddress =
          detailAddress ||
          directAddress ||
          initialAddress;

        setForm(previous => {
          if (previous.citizenId !== citizen.citizenId) {
            return previous;
          }

          const name = getString(
            getValue(citizenDetail, ['name', 'fullName']),
          );

          const mobile = getString(
            getValue(citizenDetail, ['mobile', 'mobileNumber']),
          );

          const email = getString(
            getValue(citizenDetail, ['email']),
          );

          const wardId = getNumber(
            getValue(citizenDetail, ['wardId', 'WardId']),
          );

          const wardName = getString(
            getValue(citizenDetail, ['wardName', 'WardName']),
          );

          return {
            ...previous,
            citizenName: name || citizen.name,
            fullName: name || citizen.name,
            mobileNumber: mobile || citizen.mobile || '',
            email: email || citizen.email || '',
            wardId: wardId ?? citizen.wardId ?? null,
            wardName: wardName || citizen.wardName || '',
            address: finalAddress,
          };
        });

        console.log('CITIZEN ADDRESS ID:', detailAddressId);
        console.log('FINAL AUTO FILLED ADDRESS:', finalAddress);
      } catch (error: unknown) {
        console.log('CITIZEN DETAIL ERROR:', error);
      }
    },
    [addresses],
  );

  // ------------------------------------------------
  // PRESELECT CITIZEN FROM PARENT
  // ------------------------------------------------

  useEffect(() => {
    if (!selectedCitizen || !isRecord(selectedCitizen)) {
      return;
    }

    const citizenId = getNumber(
      getValue(selectedCitizen, [
        'citizenId',
        'citizenID',
        'id',
        'Id',
      ]),
    );

    if (!citizenId) {
      return;
    }

    const mappedCitizen: CitizenOption = {
      citizenId,

      name: getString(
        getValue(selectedCitizen, [
          'name',
          'fullName',
          'citizenName',
        ]),
      ),

      mobile: getString(
        getValue(selectedCitizen, [
          'mobile',
          'mobileNumber',
        ]),
      ),

      email:
        getString(getValue(selectedCitizen, ['email'])) || null,

      wardId: getNumber(
        getValue(selectedCitizen, ['wardId', 'WardId']),
      ),

      wardName:
        getString(
          getValue(selectedCitizen, ['wardName', 'WardName']),
        ) || null,

      addressId: getNumber(
        getValue(selectedCitizen, ['addressId', 'AddressId']),
      ),

      address:
        getCitizenDirectAddress(selectedCitizen) || null,
    };

    if (!mappedCitizen.name) {
      return;
    }

    void applyCitizen(mappedCitizen);
  }, [selectedCitizen, applyCitizen]);

  // ------------------------------------------------
  // CITIZEN SELECTION
  // ------------------------------------------------

  const handleCitizenSelect = async (
    citizen: CitizenOption,
  ): Promise<void> => {
    await applyCitizen(citizen);
  };

  // ------------------------------------------------
  // CREATE WATER CONSUMER API
  // ------------------------------------------------

  const handleCreateConsumer = async (): Promise<void> => {
    if (loading) {
      return;
    }

    if (!form.consumerNumber.trim()) {
      Alert.alert(t('addWaterConsumer.validation.requiredTitle'), t('addWaterConsumer.validation.consumerNumberRequired'));
      return;
    }

    if (!form.fullName.trim()) {
      Alert.alert(
        t('addWaterConsumer.validation.requiredTitle'),
        t('addWaterConsumer.validation.fullNameRequired'),
      );
      return;
    }

    if (!form.citizenId) {
      Alert.alert(
        t('addWaterConsumer.validation.requiredTitle'),
        t('addWaterConsumer.validation.citizenRequired'),
      );
      return;
    }

    if (!form.address.trim()) {
      Alert.alert(
        t('addWaterConsumer.validation.requiredTitle'),
        t('addWaterConsumer.validation.addressRequired'),
      );
      return;
    }

    if (
      form.mobileNumber.trim() &&
      !/^[0-9]{10}$/.test(form.mobileNumber.trim())
    ) {
      Alert.alert(
        t('addWaterConsumer.validation.invalidMobileTitle'),
        t('addWaterConsumer.validation.mobileInvalid'),
      );
      return;
    }

    const consumerData: WaterConsumerCreateRequest = {
      citizenId: form.citizenId,
      consumerNumber: form.consumerNumber.trim(),
      fullName: form.fullName.trim(),
      mobileNumber: form.mobileNumber.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim(),
      wardId: form.wardId,
      accountStatus: 'Active',
      isActive: true,
    };

    console.log(
      'WATER CONSUMER POST REQUEST:',
      JSON.stringify(consumerData, null, 2),
    );

    try {
      setLoading(true);

      const response = await waterConsumerApi.createWaterConsumer(
        consumerData,
      );

      console.log(
        'WATER CONSUMER POST SUCCESS:',
        JSON.stringify(response, null, 2),
      );

      const createdConsumer: WaterConsumerCreated = {
        waterConsumerId: extractConsumerId(response),
        citizenId: form.citizenId,
        consumerNumber: form.consumerNumber.trim(),
        fullName: form.fullName.trim(),
        mobileNumber: form.mobileNumber.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim(),
        wardId: form.wardId,
        accountStatus: 'Active',
      };

      // Embedded mode: send created consumer to parent.
      if (embedded && onConsumerCreated) {
        onConsumerCreated(createdConsumer);
        return;
      }

      // Standalone mode.
      Alert.alert(
        t('common.success'),
        t('addWaterConsumer.messages.createSuccess'),
        [
          {
            text: t('common.submit'),
            onPress: () => {
              setForm(createInitialForm());
            },
          },
        ],
      );
    } catch (error: unknown) {
      console.log('WATER CONSUMER POST ERROR:', error);

      if (isRecord(error) && isRecord(error.response)) {
        console.log(
          'WATER CONSUMER API STATUS:',
          error.response.status,
        );

        console.log(
          'WATER CONSUMER API ERROR DATA:',
          JSON.stringify(error.response.data, null, 2),
        );
      }

      Alert.alert(
        t('addWaterConsumer.messages.createFailedTitle'),
        getErrorMessage(error, t('addWaterConsumer.messages.createError')),
      );
    } finally {
      setLoading(false);
    }
  };

  // ------------------------------------------------
  // CANCEL
  // ------------------------------------------------

  const handleCancel = (): void => {
    if (loading) {
      return;
    }

    if (onCancel) {
      onCancel();
      return;
    }

    if (embedded) {
      setForm(createInitialForm());
      return;
    }

    setForm(createInitialForm());

    navigation.goBack();
  };

  // ------------------------------------------------
  // FORM CONTENT
  // ------------------------------------------------

  const formContent = (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        <MnpCard>
          <MnpSectionTitle
            title={t('addWaterConsumer.sections.title')}
            subtitle={t('addWaterConsumer.sections.subtitle')}
          />

          <View style={styles.row}>
            <View style={styles.column}>
              <MnpSurveyField
                label={t('addWaterConsumer.fields.consumerNumber')}
                required
                value={form.consumerNumber}
                onChangeText={value =>
                  updateField('consumerNumber', value)
                }
                placeholder={t('addWaterConsumer.placeholders.consumerNumber')}
              />
            </View>

            <View style={styles.column}>
              <MnpSurveyField
                label={t('addWaterConsumer.fields.fullName')}
                required
                value={form.fullName}
                onChangeText={value =>
                  updateField('fullName', value)
                }
                placeholder={t('addWaterConsumer.placeholders.fullName')}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.column}>
              <MnpSurveyField
                label={t('addWaterConsumer.fields.mobileNumber')}
                value={form.mobileNumber}
                onChangeText={value =>
                  updateField('mobileNumber', value)
                }
                placeholder={t('addWaterConsumer.placeholders.mobileNumber')}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.column}>
              <MnpSurveyField
                label={t('addWaterConsumer.fields.email')}
                value={form.email}
                onChangeText={value =>
                  updateField('email', value)
                }
                placeholder={t('addWaterConsumer.placeholders.email')}
                keyboardType="email-address"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.column}>
              <MnpCitizenPicker
                citizens={citizens}
                selectedCitizenId={form.citizenId}
                onSelect={handleCitizenSelect}
                loading={citizenLoading}
              />
            </View>

            <View style={styles.column}>
              <Text style={styles.label}>
                {t('addWaterConsumer.fields.wardName')}
              </Text>

              <View style={styles.readOnlyInput}>
                <Text
                  style={[
                    styles.readOnlyText,
                    !form.wardName && styles.placeholder,
                  ]}>
                  {form.wardName || t('addWaterConsumer.placeholders.wardAutoFilled')}
                </Text>
              </View>
            </View>
          </View>

          <MnpSurveyField
            label={t('addWaterConsumer.fields.address')}
            required
            value={form.address}
            onChangeText={value =>
              updateField('address', value)
            }
            placeholder={t('addWaterConsumer.placeholders.address')}
            multiline
            numberOfLines={4}
          />
        </MnpCard>

        <View style={styles.actions}>
          <View style={styles.button}>
            <MnpButton
              title={t('common.cancel')}
              variant="outline"
              onPress={handleCancel}
              disabled={loading}
            />
          </View>

          <View style={styles.button}>
            <MnpButton
              title={t('addWaterConsumer.buttons.createConsumer')}
              variant="primary"
              onPress={handleCreateConsumer}
              loading={loading}
              disabled={loading}
            />
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );

  // ------------------------------------------------
  // EMBEDDED UI
  // ------------------------------------------------

  if (embedded) {
    return (
      <View style={styles.embeddedContainer}>
        {formContent}
      </View>
    );
  }

  // ------------------------------------------------
  // STANDALONE UI
  // ------------------------------------------------

  return (
    <ScreenContainer>
      <MnpAppHeader
        title={t('addWaterConsumer.header.title')}
        subtitle={t('addWaterConsumer.header.subtitle')}
        showBackButton
      />

      {formContent}
    </ScreenContainer>
  );
};

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  embeddedContainer: {
    flex: 1,
    width: '100%',
  },

  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },

  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },

  column: {
    flex: 1,
  },

  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.slateText,
    marginBottom: spacing.xs,
  },

  readOnlyInput: {
    minHeight: controlSize.touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.cardMuted,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },

  readOnlyText: {
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },

  placeholder: {
    color: colors.mutedText,
  },

  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },

  button: {
    flex: 1,
  },
});
