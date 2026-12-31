
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import {
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import {
  ScreenContainer,
  MnpAppHeader,
  MnpCard,
  MnpSectionTitle,
  MnpSurveyField,
  MnpDropdown,
  MnpButton,
} from '@shared/components';

import type {
  DropdownOption,
} from '@shared/components/MnpDropdown';

import {
  citizenApi,
} from '@features/citizens/service/citizenApi';

import {
  propertyApi,
} from '@features/property/services/propertyApi';

import type {
  PropertyCreateRequest,
} from '@features/property/models/propertyTypes';
import {colors, radius, spacing, typography} from '@shared/theme';
import {useTranslation} from 'react-i18next';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type PropertyForm = {
  propertyNumber: string;
  propertyType: string;
  ownerCitizenId: number | null;
  wardId: number | null;
  address: string;
  taxAssessmentEffectiveFrom: string;
  plotNumber: string;
  area: string;
  constructionType: string;
  occupantId: number | null;
  zoneNumber: string;
  remark: string;
  lastBillPayment: string;
  currentBillPayment: string;
  propertyStatus: string;
};

type CitizenItem = {
  citizenId: number;
  name: string;
  isActive?: boolean;
  isDeleted?: boolean;
};

type WardItem = {
  wardId: number;
  name: string;
  isActive?: boolean;
  isDeleted?: boolean;
};

type CreatePropertyScreenProps = {
  citizen?: any;
  embedded?: boolean;
  initialProperty?: any;
  onSaved?: () => void;
  onCancel?: () => void;
};

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getField = (
  item: any,
  keys: string[],
  fallback: any = null,
) => {
  if (!item || typeof item !== 'object') {
    return fallback;
  }

  for (const key of keys) {
    const value = item[key];

    if (
      value !== undefined &&
      value !== null &&
      value !== ''
    ) {
      return value;
    }
  }

  // Also supports PascalCase / camelCase differences.
  const itemKeys = Object.keys(item);

  for (const key of keys) {
    const matchedKey = itemKeys.find(
      itemKey =>
        itemKey.toLowerCase() === key.toLowerCase(),
    );

    if (matchedKey) {
      const value = item[matchedKey];

      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {
        return value;
      }
    }
  }

  return fallback;
};

const extractList = (
  response: any,
  depth = 0,
): any[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (
    !response ||
    typeof response !== 'object' ||
    depth > 4
  ) {
    return [];
  }

  const possibleKeys = [
    'data',
    'items',
    'result',
    'results',
    'records',
    'value',
  ];

  for (const key of possibleKeys) {
    const value = response[key];

    if (Array.isArray(value)) {
      return value;
    }
  }

  for (const key of possibleKeys) {
    const value = response[key];

    if (value && typeof value === 'object') {
      const result = extractList(value, depth + 1);

      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
};

const generatePropertyNumber = () => {
  const date = new Date();

  const datePart = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('');

  return `PROP-${datePart}-${String(Date.now()).slice(-6)}`;
};

const getNumericValue = (
  value: any,
): number | null => {
  if (
    value === undefined ||
    value === null ||
    value === ''
  ) {
    return null;
  }

  const numberValue = Number(value);

  return Number.isFinite(numberValue)
    ? numberValue
    : null;
};

const formatDateForForm = (value: any): string => {
  const date = String(value ?? '').trim();
  const isoDate = date.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);

  if (isoDate) {
    return `${isoDate[3]}-${isoDate[2]}-${isoDate[1]}`;
  }

  return date;
};

const isValidDDMMYYYY = (value: string): boolean => {
  const match = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);

  if (!match) {
    return false;
  }

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const isLeapYear =
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return (
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth[month - 1]
  );
};

const getCitizenId = (
  citizen: any,
): number | null => {
  return getNumericValue(
    getField(citizen, [
      'citizenId',
      'CitizenId',
      'id',
      'Id',
    ]),
  );
};

const getWardId = (
  citizen: any,
): number | null => {
  return getNumericValue(
    getField(citizen, [
      'wardId',
      'WardId',
    ]),
  );
};

const getPropertyId = (
  property: any,
): number | string | null => {
  return getField(property, [
    'propertyId',
    'PropertyId',
    'id',
    'Id',
  ]);
};

const getBooleanValue = (
  value: any,
  fallback = true,
): boolean => {
  if (value === undefined || value === null) {
    return fallback;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = String(value).toLowerCase();

  return (
    normalized === 'true' ||
    normalized === '1'
  );
};

const isAvailable = (item: any) => {
  const deleted = getBooleanValue(
    getField(item, ['isDeleted', 'IsDeleted'], false),
    false,
  );

  const active = getBooleanValue(
    getField(item, ['isActive', 'IsActive'], true),
    true,
  );

  return !deleted && active;
};

// --------------------------------------------------
// FORM INITIAL VALUES
// --------------------------------------------------

const createInitialForm = (
  citizen: any,
  property?: any,
): PropertyForm => {
  return {
    propertyNumber: String(
      getField(
        property,
        ['propertyNumber', 'PropertyNumber'],
        generatePropertyNumber(),
      ),
    ),

    propertyType: String(
      getField(
        property,
        ['propertyType', 'PropertyType'],
        '',
      ),
    ),

    ownerCitizenId:
      getNumericValue(
        getField(
          property,
          ['ownerCitizenId', 'OwnerCitizenId'],
        ),
      ) ?? getCitizenId(citizen),

    wardId:
      getNumericValue(
        getField(
          property,
          ['wardId', 'WardId'],
        ),
      ) ?? getWardId(citizen),

    address: String(
      getField(
        property,
        [
          'propertyAddress',
          'PropertyAddress',
          'address',
          'Address',
        ],
        '',
      ),
    ),

    taxAssessmentEffectiveFrom: formatDateForForm(
      getField(
        property,
        ['taxAssessmentEffectiveFrom', 'TaxAssessmentEffectiveFrom'],
        '',
      ),
    ),

    plotNumber: String(
      getField(
        property,
        ['plotNumber', 'PlotNumber'],
        '',
      ),
    ),

    area: String(
      getField(
        property,
        [
          'areaSqFt',
          'AreaSqFt',
          'area',
          'Area',
        ],
        '',
      ),
    ),

    constructionType: String(
      getField(
        property,
        ['constructionType', 'ConstructionType'],
        '',
      ),
    ),

    occupantId: getNumericValue(
      getField(
        property,
        ['occupantId', 'OccupantId'],
      ),
    ),

    zoneNumber: String(
      getField(
        property,
        ['zoneNumber', 'ZoneNumber'],
        '',
      ),
    ),

    remark: String(
      getField(
        property,
        ['remark', 'Remark'],
        '',
      ),
    ),

    lastBillPayment: String(
      getField(
        property,
        ['lastBillPayment', 'LastBillPayment'],
        '',
      ),
    ),

    currentBillPayment: String(
      getField(
        property,
        ['currentBillPayment', 'CurrentBillPayment'],
        '',
      ),
    ),

    propertyStatus: String(
      getField(
        property,
        ['propertyStatus', 'PropertyStatus'],
        'Active',
      ),
    ),
  };
};

// --------------------------------------------------
// DROPDOWN OPTIONS
// --------------------------------------------------

// --------------------------------------------------
// SCREEN
// --------------------------------------------------

export function CreatePropertyScreen({
  citizen: citizenProp,
  embedded = false,
  initialProperty,
  onSaved,
  onCancel,
}: CreatePropertyScreenProps) {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const {t} = useTranslation();

  const propertyTypeOptions: DropdownOption[] = [
    {id: 'Residential', label: t('createProperty.options.propertyType.residential')},
    {id: 'Commercial', label: t('createProperty.options.propertyType.commercial')},
    {id: 'Industrial', label: t('createProperty.options.propertyType.industrial')},
    {id: 'Institutional', label: t('createProperty.options.propertyType.institutional')},
    {id: 'Other', label: t('createProperty.options.other')},
  ];

  const constructionOptions: DropdownOption[] = [
    {id: 'RCC', label: t('createProperty.options.constructionType.rcc')},
    {id: 'Load Bearing', label: t('createProperty.options.constructionType.load bearing')},
    {id: 'Steel', label: t('createProperty.options.constructionType.steel')},
    {id: 'Temporary', label: t('createProperty.options.constructionType.temporary')},
    {id: 'Other', label: t('createProperty.options.other')},
  ];

  const zoneOptions: DropdownOption[] = [
    {id: 1, label: t('createProperty.options.zone', {number: 1})},
    {id: 2, label: t('createProperty.options.zone', {number: 2})},
    {id: 3, label: t('createProperty.options.zone', {number: 3})},
    {id: 4, label: t('createProperty.options.zone', {number: 4})},
  ];

  const statusOptions: DropdownOption[] = [
    {id: 'Active', label: t('createProperty.options.status.active')},
    {id: 'Inactive', label: t('createProperty.options.status.inactive')},
    {id: 'Pending', label: t('createProperty.options.status.pending')},
    {id: 'Under Construction', label: t('createProperty.options.status.underconstruction')},
    {id: 'Vacant', label: t('createProperty.options.status.vacant')},
    {id: 'Demolished', label: t('createProperty.options.status.demolished')},



  ];

  const citizen =
    citizenProp ?? route.params?.citizen;

  const isEditing = Boolean(initialProperty);

  const propertyId = getPropertyId(initialProperty);

  const [form, setForm] = useState<PropertyForm>(
    () => createInitialForm(citizen, initialProperty),
  );

  const [citizens, setCitizens] = useState<CitizenItem[]>([]);
  const [wards, setWards] = useState<WardItem[]>([]);

  const [loadingCitizens, setLoadingCitizens] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);
  const [saving, setSaving] = useState(false);

  const [isActive, setIsActive] = useState(
    getBooleanValue(
      getField(
        initialProperty,
        ['isActive', 'IsActive'],
        true,
      ),
      true,
    ),
  );

  // ------------------------------------------------
  // UPDATE FORM FIELD
  // ------------------------------------------------

  const updateField = <K extends keyof PropertyForm>(
    key: K,
    value: PropertyForm[K],
  ) => {
    setForm(previous => ({
      ...previous,
      [key]: value,
    }));
  };

  // ------------------------------------------------
  // LOAD CITIZENS
  // ------------------------------------------------

  const loadCitizens = useCallback(async () => {
    try {
      setLoadingCitizens(true);

      const response =
        await citizenApi.getAllCitizens();

      console.log(
        'Citizen API Response:',
        response,
      );

      const list = extractList(response);

      const mappedCitizens: CitizenItem[] = list
        .filter(isAvailable)
        .map((item: any) => ({
          citizenId: Number(
            getField(item, [
              'citizenId',
              'CitizenId',
              'id',
              'Id',
            ]),
          ),

          name: String(
            getField(
              item,
              [
                'name',
                'Name',
                'fullName',
                'FullName',
              ],
              'Unknown Citizen',
            ),
          ),

          isActive: getBooleanValue(
            getField(item, ['isActive', 'IsActive'], true),
          ),

          isDeleted: getBooleanValue(
            getField(item, ['isDeleted', 'IsDeleted'], false),
            false,
          ),
        }))
        .filter(
          item =>
            Number.isFinite(item.citizenId) &&
            item.citizenId > 0,
        );

      setCitizens(mappedCitizens);

      console.log(
        'Mapped Citizens:',
        mappedCitizens,
      );
    } catch (error: any) {
      console.error(
        'Citizen API Error:',
        error?.response?.data ?? error,
      );

      Alert.alert(
        t('common.error'),
        t('createProperty.messages.loadCitizensError'),
      );
    } finally {
      setLoadingCitizens(false);
    }
  }, [t]);

  // ------------------------------------------------
  // LOAD WARDS
  // ------------------------------------------------

  const loadWards = useCallback(async () => {
    try {
      setLoadingWards(true);

      const response =
        await citizenApi.getWards();

      console.log(
        'Ward API Response:',
        response,
      );

      const list = extractList(response);

      const mappedWards: WardItem[] = list
        .filter(isAvailable)
        .map((item: any) => ({
          wardId: Number(
            getField(item, [
              'wardId',
              'WardId',
              'id',
              'Id',
            ]),
          ),

          name: String(
            getField(
              item,
              [
                'name',
                'Name',
                'wardName',
                'WardName',
              ],
              'Unknown Ward',
            ),
          ),

          isActive: getBooleanValue(
            getField(item, ['isActive', 'IsActive'], true),
          ),

          isDeleted: getBooleanValue(
            getField(item, ['isDeleted', 'IsDeleted'], false),
            false,
          ),
        }))
        .filter(
          item =>
            Number.isFinite(item.wardId) &&
            item.wardId > 0,
        );

      setWards(mappedWards);

      console.log(
        'Mapped Wards:',
        mappedWards,
      );
    } catch (error: any) {
      console.error(
        'Ward API Error:',
        error?.response?.data ?? error,
      );

      Alert.alert(
        t('common.error'),
        t('createProperty.messages.loadWardsError'),
      );
    } finally {
      setLoadingWards(false);
    }
  }, [t]);

  // ------------------------------------------------
  // USE EFFECT
  // ------------------------------------------------

  useEffect(() => {
    loadCitizens();
    loadWards();
  }, [loadCitizens, loadWards]);

  // Update form when selected property changes.
  useEffect(() => {
    setForm(
      createInitialForm(citizen, initialProperty),
    );

    setIsActive(
      getBooleanValue(
        getField(
          initialProperty,
          ['isActive', 'IsActive'],
          true,
        ),
        true,
      ),
    );
  }, [citizen, initialProperty]);

  // ------------------------------------------------
  // DROPDOWN OPTIONS
  // ------------------------------------------------

  const citizenOptions: DropdownOption[] = useMemo(
    () =>
      citizens.map(item => ({
        id: item.citizenId,
        label: item.name,
      })),
    [citizens],
  );

  const wardOptions: DropdownOption[] = useMemo(
    () =>
      wards.map(item => ({
        id: item.wardId,
        label: item.name,
      })),
    [wards],
  );

  // ------------------------------------------------
  // VALIDATION
  // ------------------------------------------------

  const validateForm = () => {
    if (!form.propertyType) {
      Alert.alert(
        t('createProperty.validation.requiredTitle'),
        t('createProperty.validation.propertyTypeRequired'),
      );

      return false;
    }

    if (!form.wardId) {
      Alert.alert(
        t('createProperty.validation.requiredTitle'),
        t('createProperty.validation.wardRequired'),
      );

      return false;
    }

    if (!form.address.trim()) {
      Alert.alert(
        t('createProperty.validation.requiredTitle'),
        t('createProperty.validation.addressRequired'),
      );

      return false;
    }

    if (
      form.taxAssessmentEffectiveFrom.trim() &&
      !isValidDDMMYYYY(form.taxAssessmentEffectiveFrom.trim())
    ) {
      Alert.alert(
        t('createProperty.validation.invalidTitle'),
        t('createProperty.validation.taxAssessmentEffectiveFromInvalid'),
      );

      return false;
    }

    if (!form.zoneNumber) {
      Alert.alert(
        t('createProperty.validation.requiredTitle'),
        t('createProperty.validation.zoneRequired'),
      );

      return false;
    }

    if (!form.propertyStatus) {
      Alert.alert(
        t('createProperty.validation.requiredTitle'),
        t('createProperty.validation.statusRequired'),
      );

      return false;
    }

    if (
      form.area.trim() &&
      (
        !Number.isFinite(Number(form.area)) ||
        Number(form.area) <= 0
      )
    ) {
      Alert.alert(
        t('createProperty.validation.invalidTitle'),
        t('createProperty.validation.areaInvalid'),
      );

      return false;
    }

    // const amounts = [
    //   form.lastBillPayment,
    //   form.currentBillPayment,
    // ];

    // for (const amount of amounts) {
    //   if (
    //     amount.trim() &&
    //     (
    //       !Number.isFinite(Number(amount)) ||
    //       Number(amount) < 0
    //     )
    //   ) {
    //     Alert.alert(
    //       t('createProperty.validation.invalidTitle'),
    //       t('createProperty.validation.paymentInvalid'),
    //     );

    //     return false;
    //   }
    // }

    return true;
  };

  // ------------------------------------------------
  // SAVE PROPERTY - CREATE / UPDATE
  // ------------------------------------------------

  const handleSave = async () => {
    if (saving) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    if (isEditing && propertyId === null) {
      Alert.alert(
        t('common.error'),
        t('createProperty.messages.propertyIdMissing'),
      );

      return;
    }

    const payload: PropertyCreateRequest = {
      propertyNumber: form.propertyNumber,

      propertyType: form.propertyType,

      ownerCitizenId: form.ownerCitizenId,

      wardId: form.wardId!,

      propertyAddress: form.address.trim(),

      taxAssessmentEffectiveFrom:
        form.taxAssessmentEffectiveFrom.trim() || null,

      plotNumber: form.plotNumber.trim() || null,

      areaSqFt: form.area.trim()
        ? Number(form.area)
        : null,

      constructionType:
        form.constructionType || null,

      occupantId: form.occupantId,

      zoneNumber: Number(form.zoneNumber),

      remark: form.remark.trim() || null,

      lastBillPayment: form.lastBillPayment.trim()
        ? Number(form.lastBillPayment)
        : null,

      currentBillPayment: form.currentBillPayment.trim()
        ? Number(form.currentBillPayment)
        : null,

      propertyStatus: form.propertyStatus,

      isActive,
    };

    try {
      setSaving(true);

      console.log(
        isEditing
          ? 'Update Property Payload:'
          : 'Create Property Payload:',
        JSON.stringify(payload, null, 2),
      );

      let response: any;

      if (isEditing) {
        response = await propertyApi.updateProperty(
          propertyId as number,
          payload,
        );

        console.log(
          'Update Property Response:',
          response,
        );
      } else {
        response = await propertyApi.createProperty(
          payload,
        );

        console.log(
          'Create Property Response:',
          response,
        );
      }

      Alert.alert(
        t('common.success'),
        isEditing
          ? t('createProperty.messages.updateSuccess')
          : t('createProperty.messages.createSuccess'),
        [
          {
            text: 'OK',
            onPress: () => {
              if (onSaved) {
                onSaved();
              }

              if (!embedded) {
                navigation.goBack();
              }
            },
          },
        ],
      );
    } catch (error: any) {
  console.log('========== PROPERTY API ERROR ==========');
  console.log('Status:', error?.response?.status);
  console.log('Error Data:', JSON.stringify(error?.response?.data, null, 2));
  console.log('Error Message:', error?.message);
  console.log('Request Payload:', JSON.stringify(payload, null, 2));
  console.log('========================================');

  const message =
    error?.response?.data?.message ||
    error?.response?.data?.title ||
    error?.message ||
    t('createProperty.messages.createError');

  Alert.alert(t('common.error'), message);
} finally {
  setSaving(false);
}
  };

  // ------------------------------------------------
  // CANCEL
  // ------------------------------------------------

  const handleCancel = () => {
    if (embedded) {
      onCancel?.();
      return;
    }

    navigation.goBack();
  };

  // ------------------------------------------------
  // FORM UI
  // ------------------------------------------------

  const formContent = (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={
        Platform.OS === 'ios'
          ? 'padding'
          : undefined
      }>
      <ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={embedded}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}>

        {/* PROPERTY INFORMATION */}

        <MnpCard>
          <MnpSectionTitle
            title={t('createProperty.sections.propertyInformation')}
            subtitle={t('createProperty.sections.propertyInformationSubtitle')}
          />

          <MnpDropdown
            label={t('createProperty.fields.propertyType')}
            required
            options={propertyTypeOptions}
            selectedValue={form.propertyType || null}
            placeholder={t('createProperty.placeholders.selectPropertyType')}
            onSelect={value =>
              updateField(
                'propertyType',
                String(value),
              )
            }
          />

          <MnpDropdown
            label={t('createProperty.fields.ward')}
            required
            options={wardOptions}
            selectedValue={form.wardId}
            placeholder={t('createProperty.placeholders.selectWard')}
            loading={loadingWards}
            onSelect={value =>
              updateField(
                'wardId',
                Number(value),
              )
            }
          />

          <MnpSurveyField
            label={t('createProperty.fields.propertyAddress')}
            required
            value={form.address}
            onChangeText={value =>
              updateField('address', value)
            }
            placeholder={t('createProperty.placeholders.propertyAddress')}
            multiline
            numberOfLines={3}
          />

          <MnpSurveyField
            label={t('createProperty.fields.taxAssessmentEffectiveFrom')}
            value={form.taxAssessmentEffectiveFrom}
            onChangeText={value =>
              updateField('taxAssessmentEffectiveFrom', value)
            }
            placeholder={t('createProperty.placeholders.taxAssessmentEffectiveFrom')}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <MnpSurveyField
            label={t('createProperty.fields.plotNumber')}
            value={form.plotNumber}
            onChangeText={value =>
              updateField('plotNumber', value)
            }
            placeholder={t('createProperty.placeholders.plotNumber')}
          />

          <MnpSurveyField
            label={t('createProperty.fields.area')}
            value={form.area}
            onChangeText={value =>
              updateField('area', value)
            }
            placeholder={t('createProperty.placeholders.area')}
            keyboardType="decimal-pad"
          />

          <MnpDropdown
            label={t('createProperty.fields.constructionType')}
            options={constructionOptions}
            selectedValue={
              form.constructionType || null
            }
            placeholder={t('createProperty.placeholders.selectConstructionType')}
            onSelect={value =>
              updateField(
                'constructionType',
                String(value),
              )
            }
          />

          <MnpDropdown
            label={t('createProperty.fields.occupant')}
            options={citizenOptions}
            selectedValue={form.occupantId}
            placeholder={t('createProperty.placeholders.selectOccupant')}
            loading={loadingCitizens}
            onSelect={value =>
              updateField(
                'occupantId',
                Number(value),
              )
            }
          />

          <MnpDropdown
            label={t('createProperty.fields.zoneNumber')}
            required
            options={zoneOptions}
            selectedValue={
              form.zoneNumber
                ? Number(form.zoneNumber)
                : null
            }
            placeholder={t('createProperty.placeholders.selectZone')}
            onSelect={value =>
              updateField(
                'zoneNumber',
                String(value),
              )
            }
          />

          <MnpSurveyField
            label={t('createProperty.fields.remark')}
            value={form.remark}
            onChangeText={value =>
              updateField('remark', value)
            }
            placeholder={t('createProperty.placeholders.remark')}
            multiline
            numberOfLines={3}
          />

        {/*<MnpSurveyField
          label={t('createProperty.fields.lastBillPayment')}
          value={form.lastBillPayment}
          onChangeText={value =>
            updateField('lastBillPayment', value)
          }
          placeholder={t('createProperty.placeholders.lastBillPayment')}
          keyboardType="decimal-pad"
        />

          <MnpSurveyField
            label={t('createProperty.fields.currentBillPayment')}
            value={form.currentBillPayment}
            onChangeText={value =>
              updateField('currentBillPayment', value)
            }
            placeholder={t('createProperty.placeholders.currentBillPayment')}
            keyboardType="decimal-pad"
          /> */}

          <MnpDropdown
            label={t('createProperty.fields.propertyStatus')}
            required
            options={statusOptions}
            selectedValue={form.propertyStatus}
            placeholder={t('createProperty.placeholders.selectStatus')}
            onSelect={value =>
              updateField(
                'propertyStatus',
                String(value),
              )
            }
          />
        </MnpCard>

        {/* PROPERTY SETTINGS */}

        <MnpCard>
          <MnpSectionTitle
            title={t('createProperty.sections.propertySettings')}
            subtitle={t('createProperty.sections.propertySettingsSubtitle')}
          />

          <Pressable
            onPress={() =>
              setIsActive(previous => !previous)
            }
            style={styles.checkboxRow}
            accessibilityRole="checkbox"
            accessibilityState={{
              checked: isActive,
            }}>

            <View
              style={[
                styles.checkbox,
                isActive && styles.checkboxChecked,
              ]}>

              {isActive && (
                <Text style={styles.checkmark}>
                  ✓
                </Text>
              )}
            </View>

            <Text style={styles.checkboxLabel}>
              {t('createProperty.fields.isActive')}
            </Text>
          </Pressable>
        </MnpCard>

        {/* BUTTONS */}

        <View style={styles.actions}>
          <View style={styles.cancelButtonWrapper}>
            <MnpButton
              title={t('common.cancel')}
              variant="outline"
              onPress={handleCancel}
              disabled={saving}
            />
          </View>

          <View style={styles.saveButtonWrapper}>
            <MnpButton
              title={
                saving
                  ? t('createProperty.buttons.pleaseWait')
                  : isEditing
                    ? t('createProperty.buttons.updateProperty')
                    : t('createProperty.buttons.createProperty')
              }
              variant="primary"
              onPress={handleSave}
              loading={saving}
              disabled={saving}
            />
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );

  // ------------------------------------------------
  // EMBEDDED MODE
  // ------------------------------------------------

  if (embedded) {
    return (
      <View style={styles.embeddedRoot}>
        {formContent}
      </View>
    );
  }

  // ------------------------------------------------
  // NORMAL SCREEN MODE
  // ------------------------------------------------

  return (
    <ScreenContainer>
      <MnpAppHeader
        title={
          isEditing
            ? t('createProperty.header.updateTitle')
            : t('createProperty.header.createTitle')
        }
        subtitle={
          isEditing
            ? t('createProperty.header.updateSubtitle')
            : t('createProperty.header.createSubtitle')
        }
        showBackButton
        onBackPress={() => navigation.goBack()}
      />

      {formContent}
    </ScreenContainer>
  );
}

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  embeddedRoot: {
    width: '100%',
    flex: 1,
    backgroundColor: 'transparent',
  },

  content: {
    padding: 14,
    paddingBottom: 35,
  },

  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },

  checkbox: {
    width: 21,
    height: 21,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },

  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  checkmark: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.sm,
    fontWeight: 'bold',
  },

  checkboxLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginLeft: spacing.sm,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 20,
  },

  cancelButtonWrapper: {
    flex: 0.8,
  },

  saveButtonWrapper: {
    flex: 1.5,
  },
});
