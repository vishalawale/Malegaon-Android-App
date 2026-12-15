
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

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type PropertyForm = {
  propertyNumber: string;
  propertyType: string;
  ownerCitizenId: number | null;
  wardId: number | null;
  address: string;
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

const propertyTypeOptions: DropdownOption[] = [
  {
    id: 'Residential',
    label: 'निवासी (Residential)',
  },
  {
    id: 'Commercial',
    label: 'व्यावसायिक (Commercial)',
  },
  {
    id: 'Industrial',
    label: 'औद्योगिक (Industrial)',
  },
  {
    id: 'Open Plot',
    label: 'मोकळी जागा (Open Plot)',
  },
  {
    id: 'Other',
    label: 'इतर (Other)',
  },
];

const constructionOptions: DropdownOption[] = [
  {
    id: 'RCC',
    label: 'RCC',
  },
  {
    id: 'Tin Shed',
    label: 'Tin Shed',
  },
  {
    id: 'Semi-Pucca',
    label: 'Semi-Pucca',
  },
  {
    id: 'Pucca',
    label: 'Pucca',
  },
  {
    id: 'Other',
    label: 'Other',
  },
];

const zoneOptions: DropdownOption[] = [
  {id: 1, label: 'Zone 1'},
  {id: 2, label: 'Zone 2'},
  {id: 3, label: 'Zone 3'},
  {id: 4, label: 'Zone 4'},
];

const statusOptions: DropdownOption[] = [
  {
    id: 'Active',
    label: 'सक्रिय (Active)',
  },
  {
    id: 'Inactive',
    label: 'निष्क्रिय (Inactive)',
  },
  {
    id: 'Pending',
    label: 'प्रलंबित (Pending)',
  },
];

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
        'Error',
        'Unable to load citizens.',
      );
    } finally {
      setLoadingCitizens(false);
    }
  }, []);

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
        'Error',
        'Unable to load wards.',
      );
    } finally {
      setLoadingWards(false);
    }
  }, []);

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
        'Required',
        'Please select Property Type.',
      );

      return false;
    }

    if (!form.wardId) {
      Alert.alert(
        'Required',
        'Please select Ward.',
      );

      return false;
    }

    if (!form.address.trim()) {
      Alert.alert(
        'Required',
        'Please enter Property Address.',
      );

      return false;
    }

    if (!form.zoneNumber) {
      Alert.alert(
        'Required',
        'Please select Zone Number.',
      );

      return false;
    }

    if (!form.propertyStatus) {
      Alert.alert(
        'Required',
        'Please select Property Status.',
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
        'Invalid',
        'Please enter a valid Area.',
      );

      return false;
    }

    const amounts = [
      form.lastBillPayment,
      form.currentBillPayment,
    ];

    for (const amount of amounts) {
      if (
        amount.trim() &&
        (
          !Number.isFinite(Number(amount)) ||
          Number(amount) < 0
        )
      ) {
        Alert.alert(
          'Invalid',
          'Please enter valid payment amounts.',
        );

        return false;
      }
    }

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
        'Error',
        'Property ID not found. Unable to update property.',
      );

      return;
    }

    const payload: PropertyCreateRequest = {
      propertyNumber: form.propertyNumber,

      propertyType: form.propertyType,

      ownerCitizenId: form.ownerCitizenId,

      wardId: form.wardId!,

      propertyAddress: form.address.trim(),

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
        'Success',
        isEditing
          ? 'Property updated successfully.'
          : 'Property created successfully.',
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
      console.error(
        isEditing
          ? 'Update Property API Error:'
          : 'Create Property API Error:',
        error?.response?.data ?? error,
      );

      const message =
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        (
          isEditing
            ? 'Unable to update property.'
            : 'Unable to create property.'
        );

      Alert.alert('Error', message);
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
            title="Property Information"
            subtitle="मालमत्तेची माहिती"
          />

          <MnpDropdown
            label="मालमत्तेचा प्रकार (Property Type)"
            required
            options={propertyTypeOptions}
            selectedValue={form.propertyType || null}
            placeholder="Select Property Type"
            onSelect={value =>
              updateField(
                'propertyType',
                String(value),
              )
            }
          />

          <MnpDropdown
            label="प्रभाग क्रमांक (Ward)"
            required
            options={wardOptions}
            selectedValue={form.wardId}
            placeholder="Select Ward"
            loading={loadingWards}
            onSelect={value =>
              updateField(
                'wardId',
                Number(value),
              )
            }
          />

          <MnpSurveyField
            label="मालमत्तेचा पत्ता (Property Address)"
            required
            value={form.address}
            onChangeText={value =>
              updateField('address', value)
            }
            placeholder="Enter complete property address"
            multiline
            numberOfLines={3}
          />

          <MnpSurveyField
            label="प्लॉट क्रमांक (Plot Number)"
            value={form.plotNumber}
            onChangeText={value =>
              updateField('plotNumber', value)
            }
            placeholder="Enter plot number"
          />

          <MnpSurveyField
            label="क्षेत्रफळ (Area - Sq. Ft.)"
            value={form.area}
            onChangeText={value =>
              updateField('area', value)
            }
            placeholder="Enter area"
            keyboardType="decimal-pad"
          />

          <MnpDropdown
            label="बांधकामाचा प्रकार (Construction Type)"
            options={constructionOptions}
            selectedValue={
              form.constructionType || null
            }
            placeholder="Select Construction Type"
            onSelect={value =>
              updateField(
                'constructionType',
                String(value),
              )
            }
          />

          <MnpDropdown
            label="भोगवटादार (Occupant)"
            options={citizenOptions}
            selectedValue={form.occupantId}
            placeholder="Select Occupant"
            loading={loadingCitizens}
            onSelect={value =>
              updateField(
                'occupantId',
                Number(value),
              )
            }
          />

          <MnpDropdown
            label="झोन क्रमांक (Zone Number)"
            required
            options={zoneOptions}
            selectedValue={
              form.zoneNumber
                ? Number(form.zoneNumber)
                : null
            }
            placeholder="Select Zone"
            onSelect={value =>
              updateField(
                'zoneNumber',
                String(value),
              )
            }
          />

          <MnpSurveyField
            label="शेरा (Remark)"
            value={form.remark}
            onChangeText={value =>
              updateField('remark', value)
            }
            placeholder="Enter remark"
            multiline
            numberOfLines={3}
          />

          <MnpSurveyField
            label="मागील बिल पेमेंट (Last Bill Payment)"
            value={form.lastBillPayment}
            onChangeText={value =>
              updateField('lastBillPayment', value)
            }
            placeholder="Enter last bill payment"
            keyboardType="decimal-pad"
          />

          <MnpSurveyField
            label="सध्याचे बिल पेमेंट (Current Bill Payment)"
            value={form.currentBillPayment}
            onChangeText={value =>
              updateField('currentBillPayment', value)
            }
            placeholder="Enter current bill payment"
            keyboardType="decimal-pad"
          />

          <MnpDropdown
            label="मालमत्तेची स्थिती (Property Status)"
            required
            options={statusOptions}
            selectedValue={form.propertyStatus}
            placeholder="Select Status"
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
            title="Property Settings"
            subtitle="मालमत्ता सेटिंग्ज"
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
              सक्रिय (Active)
            </Text>
          </Pressable>
        </MnpCard>

        {/* BUTTONS */}

        <View style={styles.actions}>
          <View style={styles.cancelButtonWrapper}>
            <MnpButton
              title="Cancel"
              variant="outline"
              onPress={handleCancel}
              disabled={saving}
            />
          </View>

          <View style={styles.saveButtonWrapper}>
            <MnpButton
              title={
                saving
                  ? 'Please wait...'
                  : isEditing
                    ? 'Update Property'
                    : 'Create Property'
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
            ? 'Update Property'
            : 'Create Property'
        }
        subtitle={
          isEditing
            ? 'मालमत्तेची माहिती बदला'
            : 'मालमत्तेची नवीन नोंदणी'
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