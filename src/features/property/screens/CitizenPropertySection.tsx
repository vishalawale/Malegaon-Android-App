
import React, {
  useCallback,
  useEffect,
  useState,
  useRef,
} from 'react';

import {useTranslation} from 'react-i18next';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
} from 'react-native';

import {
  RefreshCw,
  Plus,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Building2,
  ReceiptText,
} from 'lucide-react-native';

import {
  MnpCard,
  MnpSectionTitle,
} from '@shared/components';

import {
  colors,
  radius,
  spacing,
  typography,
} from '@shared/theme';

import {translateDisplayValue} from
  '@shared/localization/displayValue';

import {propertyTaxBillApi} from
  '@features/property/services/propertyTaxBillApi';

import {propertyApi} from
  '@features/property/services/propertyApi';

import {propertyCitizenTaxApi} from
  '@features/property/services/propertyCitizenTaxApi';

import {CreatePropertyScreen} from
  '@features/property/screens/CreatePropertyScreen';

import PropertyTaxOverviewScreen from
  '@features/property/PropertyTaxTab/PropertyTaxOverviewScreen';

import PropertyTaxAssessmentScreen from
  '@features/property/PropertyTaxTab/PropertyTaxAssessmentScreen';

import PropertyTaxCollectionScreen from
  '@features/property/PropertyTaxTab/PropertyTaxCollectionScreen';

import PropertyTaxRecordsScreen from
  '@features/property/PropertyTaxTab/PropertyTaxRecordsScreen';

import PropertyTaxCorrectionsScreen from
  '@features/property/PropertyTaxTab/PropertyTaxCorrectionsScreen';

  import {propertyTaxCollectionApi} from
  '@features/property/services/propertyTaxCollectionApi';

type Props = {
  citizen: any;
};

type PropertyRecord = Record<string, any>;

type TaxTab =
  | 'overview'
  | 'assessment'
  | 'collection'
  | 'records'
  | 'corrections';

const TAX_TABS: {key: TaxTab; label: string}[] = [
  {key: 'overview', label: 'सारांश (Overview)'},
  {key: 'assessment', label: 'कर आकारणी (Assessment)'},
  {key: 'collection', label: 'वसुली (Collection)'},
  {key: 'records', label: 'नोंदी (Records)'},
  {key: 'corrections', label: 'दुरुस्ती (Corrections)'},
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getField = (
  item: any,
  keys: string[],
  fallback: any = '-',
): any => {
  if (!item || typeof item !== 'object') {
    return fallback;
  }

  const actualKey = Object.keys(item).find(key =>
    keys.some(
      expected => key.toLowerCase() === expected.toLowerCase(),
    ),
  );

  const value = actualKey ? item[actualKey] : undefined;

  return value !== undefined &&
    value !== null &&
    String(value).trim() !== ''
    ? value
    : fallback;
};

const extractArray = (response: any): any[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const priorityKeys = [
    'data',
    'items',
    'result',
    'results',
    'records',
    'properties',
    'propertyList',
    'value',
  ];

  // First check common API response properties.
  for (const expectedKey of priorityKeys) {
    const actualKey = Object.keys(response).find(
      key => key.toLowerCase() === expectedKey.toLowerCase(),
    );

    if (!actualKey) {
      continue;
    }

    const value = response[actualKey];

    if (Array.isArray(value)) {
      return value;
    }

    if (value && typeof value === 'object') {
      const nested = extractArray(value);

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  // Check remaining nested objects.
  for (const value of Object.values(response)) {
    if (value && typeof value === 'object') {
      const nested = extractArray(value);

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
};

const isDeletedProperty = (property: any) => {
  const value = getField(property, ['isDeleted'], false);

  return (
    value === true ||
    String(value).toLowerCase() === 'true'
  );
};

const getPropertyOwnerId = (property: any): number => {
  if (!property || typeof property !== 'object') {
    return 0;
  }

  const directOwnerId = getField(
    property,
    [
      'ownerCitizenId',
      'OwnerCitizenId',
      'citizenId',
      'CitizenId',
    ],
    0,
  );

  const directId = Number(directOwnerId);

  if (Number.isFinite(directId) && directId > 0) {
    return directId;
  }

  const ownerKeys = [
    'owner',
    'citizen',
    'ownerCitizen',
    'propertyOwner',
    'ownerDetails',
  ];

  for (const key of ownerKeys) {
    const actualKey = Object.keys(property).find(
      item => item.toLowerCase() === key.toLowerCase(),
    );

    if (!actualKey) {
      continue;
    }

    const owner = property[actualKey];

    if (!owner || typeof owner !== 'object') {
      continue;
    }

    const ownerId = Number(
      getField(
        owner,
        ['citizenId', 'id', 'ownerCitizenId'],
        0,
      ),
    );

    if (Number.isFinite(ownerId) && ownerId > 0) {
      return ownerId;
    }
  }

  return 0;
};

const findNestedValue = (
  source: any,
  keys: string[],
  depth = 0,
): number | null => {
  if (
    source === null ||
    source === undefined ||
    typeof source !== 'object' ||
    depth > 7
  ) {
    return null;
  }

  for (const key of Object.keys(source)) {
    if (
      keys.some(
        expected => key.toLowerCase() === expected.toLowerCase(),
      )
    ) {
      const rawValue = source[key];

      if (
        rawValue !== null &&
        rawValue !== undefined &&
        typeof rawValue !== 'object'
      ) {
        const cleanedValue = String(rawValue)
          .replace(/[₹,\s]/g, '');

        const value = Number(cleanedValue);

        if (Number.isFinite(value)) {
          return value;
        }
      }
    }
  }

  for (const key of Object.keys(source)) {
    const child = source[key];

    if (child && typeof child === 'object') {
      const result = findNestedValue(
        child,
        keys,
        depth + 1,
      );

      if (result !== null) {
        return result;
      }
    }
  }

  return null;
};

const findNestedField = (
  source: any,
  keys: string[],
  depth = 0,
): any => {
  if (
    source === null ||
    source === undefined ||
    typeof source !== 'object' ||
    depth > 7
  ) {
    return null;
  }

  for (const key of Object.keys(source)) {
    if (
      keys.some(
        expected => key.toLowerCase() === expected.toLowerCase(),
      )
    ) {
      const value = source[key];

      if (
        value !== null &&
        value !== undefined &&
        typeof value !== 'object' &&
        String(value).trim() !== ''
      ) {
        return value;
      }
    }
  }

  for (const key of Object.keys(source)) {
    const child = source[key];

    if (child && typeof child === 'object') {
      const result = findNestedField(
        child,
        keys,
        depth + 1,
      );

      if (result !== null) {
        return result;
      }
    }
  }

  return null;
};

const getWardDisplayName = (
  property: any,
  citizen: any,
): string => {
  const wardKeys = [
    'wardName',
    'wardNumber',
    'wardNo',
    'wardTitle',
    'nameEnglish',
    'nameMarathi',
  ];

  const propertyWard = findNestedField(
    property,
    wardKeys,
  );

  if (propertyWard !== null && propertyWard !== undefined) {
    return String(propertyWard);
  }

  const citizenWard = findNestedField(
    citizen,
    wardKeys,
  );

  if (citizenWard !== null && citizenWard !== undefined) {
    return String(citizenWard);
  }

  const wardId =
    getField(property, ['wardId'], null) ??
    getField(citizen, ['wardId'], null);

  if (wardId !== null && wardId !== undefined) {
    return `Ward ID: ${wardId}`;
  }

  return '—';
};

const formatDate = (value: any): string => {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatCurrency = (
  value: number | null,
  language: string,
) => {
  if (value === null) {
    return '—';
  }

  return `₹${value.toLocaleString(
    language === 'mr' ? 'mr-IN' : 'en-IN',
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;
};

const formatLabel = (value: string) => {
  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/^./, character => character.toUpperCase());
};

const formatValue = (value: any): string => {
  if (value === null || value === undefined) {
    return '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'object') {
    return Array.isArray(value)
      ? `${value.length} records`
      : '[Details]';
  }

  return String(value);
};

const flattenData = (
  source: any,
  prefix = '',
  depth = 0,
): Array<{label: string; value: string}> => {
  if (
    source === null ||
    source === undefined ||
    depth > 3
  ) {
    return [];
  }

  if (Array.isArray(source)) {
    return source.flatMap((item, index) =>
      flattenData(
        item,
        `${prefix}${prefix ? ' ' : ''}${index + 1}`,
        depth + 1,
      ),
    );
  }

  if (typeof source !== 'object') {
    return prefix
      ? [{label: prefix, value: formatValue(source)}]
      : [];
  }

  const rows: Array<{label: string; value: string}> = [];

  Object.entries(source).forEach(([key, value]) => {
    if (
      value === null ||
      value === undefined ||
      typeof value === 'function'
    ) {
      return;
    }

    const label = prefix
      ? `${prefix} / ${formatLabel(key)}`
      : formatLabel(key);

    if (typeof value === 'object') {
      if (Array.isArray(value) && value.length === 0) {
        return;
      }

      rows.push(...flattenData(value, label, depth + 1));
    } else {
      rows.push({
        label,
        value: formatValue(value),
      });
    }
  });

  return rows;
};

// --------------------------------------------------
// APPROVED ANNUAL TAX
// --------------------------------------------------

const findNestedArray = (
  source: any,
  keys: string[],
  depth = 0,
): any[] | null => {
  if (
    source === null ||
    source === undefined ||
    typeof source !== 'object' ||
    depth > 7
  ) {
    return null;
  }

  for (const key of Object.keys(source)) {
    if (
      keys.some(expected => key.toLowerCase() === expected.toLowerCase()) &&
      Array.isArray(source[key])
    ) {
      return source[key];
    }
  }

  for (const key of Object.keys(source)) {
    const child = source[key];

    if (child && typeof child === 'object') {
      const result = findNestedArray(child, keys, depth + 1);

      if (result !== null) {
        return result;
      }
    }
  }

  return null;
};

const getApprovedAnnualTax = (
  response: any,
): number | null => {
  if (!response || typeof response !== 'object') {
    return null;
  }

  const summaryAmount = findNestedValue(
    response,
    ['approvedAnnualTotal', 'applicableAnnualAmountSum'],
  );

  if (summaryAmount !== null) {
    return summaryAmount;
  }

  const configurations = findNestedArray(
    response,
    ['configurations'],
  );

  if (!configurations) {
    return null;
  }

  const approvedConfigurations = configurations.filter(item => {
    const isApplicable = getField(item, ['isApplicable'], false);
    const approvalStatus = getField(item, ['approvalStatus'], '');

    return (
      (isApplicable === true ||
        String(isApplicable).toLowerCase() === 'true') &&
      String(approvalStatus).toLowerCase() === 'approved'
    );
  });

  if (approvedConfigurations.length === 0) {
    return null;
  }

  return approvedConfigurations.reduce((total, item) => {
    const amount = findNestedValue(item, ['annualAmount']);

    return total + (amount ?? 0);
  }, 0);
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export const CitizenPropertySection = ({citizen}: Props) => {
  const {t, i18n} = useTranslation();

  const citizenId = Number(
    getField(citizen, ['citizenId', 'id'], 0),
  );

  const [properties, setProperties] =
    useState<PropertyRecord[]>([]);

  const [propertyTaxConfigurations, setPropertyTaxConfigurations] =
    useState<Record<string, any>>({});

  const [propertyTaxBills, setPropertyTaxBills] =
    useState<Record<string, any[]>>({});

    const [propertyTaxCollectionSummaries, setPropertyTaxCollectionSummaries] =
  useState<Record<string, any>>({});

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [showPropertyForm, setShowPropertyForm] =
    useState(false);

  const [expandedPropertyId, setExpandedPropertyId] =
    useState<string | null>(null);

  const [activeTab, setActiveTab] =
    useState<TaxTab>('overview');

  const [taxDetails, setTaxDetails] =
    useState<any>({});

  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [detailsError, setDetailsError] =
    useState('');

  // ------------------------------------------------
  // TAB ARROW REFS AND STATES
  // ------------------------------------------------

const tabsScrollRef = useRef<ScrollViewInstance | null>(null);
  const tabsScrollOffset = useRef(0);

  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);

  const [tabsContentWidth, setTabsContentWidth] = useState(0);
  const [tabsVisibleWidth, setTabsVisibleWidth] = useState(0);

  // ------------------------------------------------
  // UPDATE TAB ARROWS
  // ------------------------------------------------

  const updateTabArrows = useCallback(
    (
      offset: number,
      contentWidth: number,
      visibleWidth: number,
    ) => {
      const maxOffset = Math.max(
        0,
        contentWidth - visibleWidth,
      );

      const canScroll = maxOffset > 5;

      setShowLeftArrow(canScroll && offset > 5);
      setShowRightArrow(canScroll && offset < maxOffset - 5);
    },
    [],
  );

  // ------------------------------------------------
  // TAB SCROLL EVENT
  // ------------------------------------------------

  const handleTabsScroll = (event: any) => {
    const offset = event.nativeEvent.contentOffset.x;

    tabsScrollOffset.current = offset;

    updateTabArrows(
      offset,
      tabsContentWidth,
      tabsVisibleWidth,
    );
  };

  // ------------------------------------------------
  // TAB LAYOUT EVENT
  // ------------------------------------------------

  const handleTabsLayout = (event: any) => {
    const width = event.nativeEvent.layout.width;

    setTabsVisibleWidth(width);

    updateTabArrows(
      tabsScrollOffset.current,
      tabsContentWidth,
      width,
    );
  };

  // ------------------------------------------------
  // TAB CONTENT SIZE EVENT
  // ------------------------------------------------

  const handleTabsContentSizeChange = (width: number) => {
    setTabsContentWidth(width);

    updateTabArrows(
      tabsScrollOffset.current,
      width,
      tabsVisibleWidth,
    );
  };

  // ------------------------------------------------
  // SCROLL TABS LEFT / RIGHT
  // ------------------------------------------------

  const scrollTabs = (direction: 'left' | 'right') => {
    const scrollAmount = 150;

    const maxOffset = Math.max(
      0,
      tabsContentWidth - tabsVisibleWidth,
    );

    const currentOffset = tabsScrollOffset.current;

    const finalOffset =
      direction === 'right'
        ? Math.min(currentOffset + scrollAmount, maxOffset)
        : Math.max(currentOffset - scrollAmount, 0);

    tabsScrollOffset.current = finalOffset;

    tabsScrollRef.current?.scrollTo({
      x: finalOffset,
      y: 0,
      animated: true,
    });
  };

  // ------------------------------------------------
  // RESET TAB SCROLL ON PROPERTY CHANGE
  // ------------------------------------------------

 useEffect(() => {
  tabsScrollOffset.current = 0;

  tabsScrollRef.current?.scrollTo({
    x: 0,
    y: 0,
    animated: false,
  });

  setShowLeftArrow(false);

  const maxOffset = Math.max(
    0,
    tabsContentWidth - tabsVisibleWidth,
  );

  setShowRightArrow(maxOffset > 5);
}, [expandedPropertyId, tabsContentWidth, tabsVisibleWidth]);
  // ------------------------------------------------
  // OUTSTANDING FROM PROPERTY TAX BILL API
  // ------------------------------------------------
// ------------------------------------------------
// OUTSTANDING FROM PROPERTY TAX COLLECTION SUMMARY API
// ------------------------------------------------

const getPropertyOutstanding = (
  propertyId: number,
): number | null => {
  const collectionSummary =
    propertyTaxCollectionSummaries[String(propertyId)];

  if (!collectionSummary) {
    return null;
  }

  return findNestedValue(
    collectionSummary,
    [
      'authoritativeOutstanding',
      'currentOutstanding',
    ],
  );
};
  // ------------------------------------------------
  // LOAD PROPERTY LIST + TAX APIS
  // ------------------------------------------------

// --------------------------------------------------
// LOAD PROPERTY LIST + TAX APIS
// --------------------------------------------------

const loadProperties = useCallback(
  async (showLoader = true) => {
    if (!Number.isFinite(citizenId) || citizenId <= 0) {
      setProperties([]);
      setError(
        'Citizen ID is missing. Please check citizen information.',
      );
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      if (showLoader) {
        setLoading(true);
      }

      setError('');
      setProperties([]);
      setPropertyTaxBills({});
      setPropertyTaxConfigurations({});
      setPropertyTaxCollectionSummaries({});

      // Step 1: Fetch Property and Ownership History.
      const [propertyResponse, ownershipResponse] =
        await Promise.all([
          propertyApi.getAllProperties(),
          propertyApi.getAllPropertyOwnershipHistory(),
        ]);

      const propertyList = extractArray(propertyResponse);
      const ownershipList = extractArray(ownershipResponse);

      if (propertyList.length === 0) {
        setProperties([]);
        setError('No property records found.');
        return;
      }

      if (ownershipList.length === 0) {
        setProperties([]);
        setError(
          'No property ownership records found for this citizen.',
        );
        return;
      }

      // Step 2: Filter ownership history by Citizen ID.
      const citizenOwnershipRecords = ownershipList.filter(
        (history: any) => {
          if (!history || typeof history !== 'object') {
            return false;
          }

          const historyCitizenId = Number(
            getField(history, ['citizenId'], 0),
          );

          const isActive = getField(
            history,
            ['isActive'],
            true,
          );

          const isDeleted = getField(
            history,
            ['isDeleted'],
            false,
          );

          return (
            historyCitizenId === citizenId &&
            isActive !== false &&
            String(isActive).toLowerCase() !== 'false' &&
            isDeleted !== true &&
            String(isDeleted).toLowerCase() !== 'true'
          );
        },
      );

      // Step 3: Get matching Property IDs.
      const citizenPropertyIds = [
        ...new Set(
          citizenOwnershipRecords
            .map((history: any) =>
              Number(
                getField(history, ['propertyId'], 0),
              ),
            )
            .filter(
              (id: number) =>
                Number.isFinite(id) && id > 0,
            ),
        ),
      ];

      if (citizenPropertyIds.length === 0) {
        setProperties([]);
        setError(
          'No property is linked to this citizen.',
        );
        return;
      }

      // Step 4: Filter properties belonging to this citizen.
      const validProperties = propertyList.filter(
        (property: any) => {
          if (!property || isDeletedProperty(property)) {
            return false;
          }

          const propertyId = Number(
            getField(property, ['propertyId', 'id'], 0),
          );

          return (
            Number.isFinite(propertyId) &&
            citizenPropertyIds.includes(propertyId)
          );
        },
      );

      if (validProperties.length === 0) {
        setProperties([]);
        setError(
          'No property is linked to this citizen.',
        );
        return;
      }

      // Step 5: Display properties immediately.
      setProperties(validProperties);
      setError('');

      // Step 6: Fetch Property Tax Bills.
      let allBills: any[] = [];

      try {
        const billsResponse =
          await propertyTaxBillApi.getAllPropertyTaxBills();

        allBills = extractArray(billsResponse);
      } catch (billError) {
        console.log(
          'PROPERTY TAX BILL API ERROR:',
          billError,
        );

        allBills = [];
      }

      // Step 7: Map bills property-wise.
      const billsMap: Record<string, any[]> = {};

      validProperties.forEach((property: any) => {
        const propertyId = Number(
          getField(property, ['propertyId', 'id'], 0),
        );

        if (!Number.isFinite(propertyId) || propertyId <= 0) {
          return;
        }

        billsMap[String(propertyId)] = allBills.filter(
          (bill: any) => {
            const billPropertyId = Number(
              getField(bill, ['propertyId'], 0),
            );

            return (
              billPropertyId === propertyId &&
              !isDeletedProperty(bill)
            );
          },
        );
      });

      setPropertyTaxBills(billsMap);

      // Step 8: Fetch Tax Configuration.
      const configurationResults = await Promise.all(
        validProperties.map(async (property: any) => {
          const propertyId = Number(
            getField(property, ['propertyId', 'id'], 0),
          );

          if (!Number.isFinite(propertyId) || propertyId <= 0) {
            return null;
          }

          try {
            const configuration =
              await propertyCitizenTaxApi.getPropertyTaxConfiguration(
                propertyId,
              );

            return {
              id: String(propertyId),
              configuration,
            };
          } catch (configurationError) {
            console.log(
              'PROPERTY TAX CONFIGURATION ERROR:',
              propertyId,
              configurationError,
            );

            return {
              id: String(propertyId),
              configuration: null,
            };
          }
        }),
      );

      const configurationMap: Record<string, any> = {};

      configurationResults.forEach(item => {
        if (item) {
          configurationMap[item.id] = item.configuration;
        }
      });

      setPropertyTaxConfigurations(configurationMap);

      // Step 9: Fetch Property Tax Collection Summary.
      const collectionResults = await Promise.all(
        validProperties.map(async (property: any) => {
          const propertyId = Number(
            getField(property, ['propertyId', 'id'], 0),
          );

          if (!Number.isFinite(propertyId) || propertyId <= 0) {
            return null;
          }

          try {
            const summary =
              await propertyTaxCollectionApi.getPropertyCollectionSummary(
                propertyId,
              );

            console.log(
              `PROPERTY ${propertyId} COLLECTION SUMMARY:`,
              summary,
            );

            return {
              id: String(propertyId),
              summary,
            };
          } catch (collectionError: any) {
            console.log(
              `PROPERTY ${propertyId} COLLECTION API ERROR:`,
              collectionError?.response?.data ??
                collectionError?.message ??
                collectionError,
            );

            return {
              id: String(propertyId),
              summary: null,
            };
          }
        }),
      );

      const collectionSummaryMap: Record<string, any> = {};

      collectionResults.forEach(item => {
        if (item) {
          collectionSummaryMap[item.id] = item.summary;
        }
      });

      setPropertyTaxCollectionSummaries(
        collectionSummaryMap,
      );

    } catch (apiError: any) {
      const status = apiError?.response?.status;

      const message =
        apiError?.response?.data?.message ||
        apiError?.response?.data?.title ||
        (status === 401
          ? 'Session expired. Please login again.'
          : status === 403
            ? 'You do not have permission to view these properties.'
            : apiError?.message ||
              'Unable to load citizen properties.');

      setProperties([]);
      setPropertyTaxBills({});
      setPropertyTaxConfigurations({});
      setPropertyTaxCollectionSummaries({});
      setError(message);

      console.log(
        'LOAD PROPERTIES ERROR:',
        apiError?.response?.data ?? apiError,
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  },
  [citizenId],
);


  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  // ------------------------------------------------
  // LOAD TAX TAB DATA
  // ------------------------------------------------

  const loadTaxDetails = async (
    propertyId: number,
    tab: TaxTab,
  ) => {
    if (!propertyId) {
      return;
    }

    setActiveTab(tab);
    setDetailsError('');

    if (tab === 'overview') {
      setDetailsLoading(false);
      return;
    }

    setDetailsLoading(true);

    try {
      let result: any = {};

      switch (tab) {
        case 'assessment': {
          const property = properties.find(item =>
            Number(getField(item, ['propertyId', 'id'], 0)) ===
            propertyId,
          );

          result = {
            summary:
              propertyTaxConfigurations[String(propertyId)] ?? null,
            property,
            demands: propertyTaxBills[String(propertyId)] ?? [],
            years: [],
          };

          break;
        }

        case 'collection': {
          // Collection API integration pending.
          break;
        }

        case 'records': {
          // Records API integration pending.
          break;
        }

        case 'corrections': {
          // Corrections API integration pending.
          break;
        }

        default:
          break;
      }

      setTaxDetails((previous: any) => ({
        ...previous,
        [propertyId]: {
          ...(previous[propertyId] || {}),
          [tab]: result,
        },
      }));
    } catch (apiError: any) {
      console.error(
        `PROPERTY TAX ${tab.toUpperCase()} ERROR:`,
        apiError?.response?.data ??
          apiError?.message ??
          apiError,
      );

      setDetailsError(
        apiError?.message ||
          apiError?.response?.data?.message ||
          apiError?.response?.data?.title ||
          'Unable to load tax details',
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ------------------------------------------------
  // REVIEW TAX
  // ------------------------------------------------

  const handleReviewTax = (propertyId: number) => {
    if (expandedPropertyId === String(propertyId)) {
      setExpandedPropertyId(null);
      return;
    }

    setExpandedPropertyId(String(propertyId));
    setActiveTab('overview');
    setDetailsError('');
    setDetailsLoading(false);
  };

  const handleTabChange = (
    propertyId: number,
    tab: TaxTab,
  ) => {
    setActiveTab(tab);

    if (tab === 'overview') {
      setDetailsError('');
      setDetailsLoading(false);
      return;
    }

    const existing = taxDetails[propertyId]?.[tab];

    if (!existing) {
      loadTaxDetails(propertyId, tab);
    }
  };

  // ------------------------------------------------
  // PROPERTY FORM
  // ------------------------------------------------

 const handlePropertySaved = async () => {
  setShowPropertyForm(false);
  setTaxDetails({});
  setPropertyTaxConfigurations({});
  setPropertyTaxBills({});
  setExpandedPropertyId(null);

  await loadProperties(true);
};

  if (showPropertyForm) {
    return (
      <CreatePropertyScreen
        key="new-property"
        citizen={citizen}
        embedded
        onSaved={handlePropertySaved}
        onCancel={() => setShowPropertyForm(false)}
      />
    );
  }

  // ------------------------------------------------
  // LOADING
  // ------------------------------------------------

  if (loading) {
    return (
      <MnpCard>
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            {t('citizenProperty.loading')}
          </Text>
        </View>
      </MnpCard>
    );
  }

  // ------------------------------------------------
  // API DATA DISPLAY
  // ------------------------------------------------

  const renderApiData = (data: any) => {
    if (data === undefined || data === null) {
      return (
        <Text style={styles.emptyDetailText}>
          No information available.
        </Text>
      );
    }

    const rows = flattenData(data);

    if (rows.length === 0) {
      return (
        <Text style={styles.emptyDetailText}>
          No records available.
        </Text>
      );
    }

    return (
      <View style={styles.dataContainer}>
        {rows.map((item, index) => (
          <View
            key={`${item.label}-${index}`}
            style={styles.dataRow}
          >
            <Text style={styles.dataLabel}>
              {item.label}
            </Text>

            <Text style={styles.dataValue}>
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  // ------------------------------------------------
  // PROPERTY OVERVIEW
  // ------------------------------------------------

  const renderPropertyOverview = (propertyId: number) => {
    const property = properties.find(item =>
      Number(getField(item, ['propertyId', 'id'], 0)) ===
      propertyId,
    );

    if (!property) {
      return (
        <Text style={styles.emptyDetailText}>
          Property information not available.
        </Text>
      );
    }

    const configuration =
      propertyTaxConfigurations[String(propertyId)];

    const owner = getField(
      property,
      ['owner', 'citizen', 'ownerCitizen'],
      {},
    );

    const ownerName = getField(
      property,
      ['ownerName', 'citizenName', 'fullName', 'name'],
      getField(
        owner,
        ['name', 'citizenName', 'fullName'],
        getField(citizen, ['name', 'citizenName', 'fullName'], '—'),
      ),
    );

    const wardName = getWardDisplayName(property, citizen);

    const propertyNumber = getField(property, ['propertyNumber']);
    const propertyType = getField(property, ['propertyType']);

    const propertyStatus = getField(
      property,
      ['propertyStatus'],
      String(getField(property, ['isActive'], true)).toLowerCase() ===
        'false'
        ? 'Inactive'
        : 'Active',
    );

    const address = getField(
      property,
      ['propertyAddress', 'address', 'addressLine1'],
    );

   const area = findNestedField(
  property,
  [
    'areaSqFt',
    'areaInSqFt',
    'areaInSquareFeet',
    'propertyArea',
    'propertyAreaSqFt',
    'plotArea',
    'plotAreaSqFt',
    'builtUpArea',
    'builtUpAreaSqFt',
    'carpetArea',
    'carpetAreaSqFt',
    'totalArea',
    'measurementArea',
  ],
);

console.log('PROPERTY AREA DATA:', property);
console.log('PROPERTY AREA VALUE:', area);

    const effectiveFrom = findNestedField(
      configuration,
      ['effectiveFrom', 'effectiveDate'],
    );

    const annualTax = getApprovedAnnualTax(configuration);

    const bills = propertyTaxBills[String(propertyId)] ?? [];

    const netCollection = findNestedValue(
      bills,
      [
        'netCollection',
        'totalCollection',
        'paidAmount',
        'totalPaid',
        'collectionAmount',
      ],
    );

    const outstanding = getPropertyOutstanding(propertyId);

    const configList = findNestedArray(
      configuration,
      ['configurations'],
    ) ?? [];

    const pendingCount = configList.filter(item =>
      String(getField(item, ['approvalStatus'], '')).toLowerCase() ===
      'pending',
    ).length;

    const taxStatus = configList.some(item => {
      const applicable = getField(item, ['isApplicable'], false);
      const approval = getField(item, ['approvalStatus'], '');

      return (
        (applicable === true ||
          String(applicable).toLowerCase() === 'true') &&
        String(approval).toLowerCase() === 'approved'
      );
    })
      ? 'Current'
      : 'Not Applicable';

    const rows = [
      {label: 'मालक (Owner)', value: String(ownerName)},
      {label: 'प्रभाग (Ward)', value: String(wardName)},
      {label: 'Property Number', value: String(propertyNumber)},
      {label: 'Property Type', value: String(propertyType)},
      {label: 'Status', value: String(propertyStatus)},
      {label: 'Address', value: String(address)},
     {
  label: 'क्षेत्रफळ (Sq. ft.)',
  value:
    area !== null && area !== undefined
      ? `${area} Sq. ft.`
      : '—',
},
      {
        label: 'Tax Assessment Effective From',
        value: formatDate(effectiveFrom),
      },
      {label: 'Tax Status', value: taxStatus},
      {
        label: 'मंजूर वार्षिक मालमत्ता कर',
        value: formatCurrency(annualTax, i18n.language),
      },
      {
        label: 'Net Collection',
        value: formatCurrency(netCollection, i18n.language),
      },
      {
        label: 'Outstanding',
        value: formatCurrency(outstanding, i18n.language),
      },
      {
        label: 'Pending',
        value: String(pendingCount),
      },
    ];

    return (
      <View style={styles.detailContent}>
        <Text style={styles.detailHeading}>
          नागरिक माहिती (Citizen Information)
        </Text>

        {rows.slice(0, 2).map((item, index) => (
          <View key={index} style={styles.dataRow}>
            <Text style={styles.dataLabel}>{item.label}</Text>
            <Text style={styles.dataValue}>{item.value}</Text>
          </View>
        ))}

        <Text style={styles.detailHeading}>
          मालमत्ता माहिती (Property Information)
        </Text>

        {rows.slice(2, 8).map((item, index) => (
          <View key={index} style={styles.dataRow}>
            <Text style={styles.dataLabel}>{item.label}</Text>
            <Text style={styles.dataValue}>{item.value}</Text>
          </View>
        ))}

        <Text style={styles.detailHeading}>
          मालमत्ता कर (Property Tax)
        </Text>

        {rows.slice(8).map((item, index) => (
          <View key={index} style={styles.dataRow}>
            <Text style={styles.dataLabel}>{item.label}</Text>
            <Text style={styles.dataValue}>{item.value}</Text>
          </View>
        ))}

        {outstanding === 0 && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>
              No outstanding balance to collect.
            </Text>
          </View>
        )}

        {configuration === null && (
          <Text style={styles.emptyDetailText}>
            Property tax configuration is not available.
          </Text>
        )}
      </View>
    );
  };

  // ------------------------------------------------
  // TAX DETAIL PANEL
  // ------------------------------------------------

  const renderTaxPanel = (propertyId: number) => {
    const details = taxDetails[propertyId]?.[activeTab];

    if (activeTab === 'overview') {
      return (
        <PropertyTaxOverviewScreen>
          {renderPropertyOverview(propertyId)}
        </PropertyTaxOverviewScreen>
      );
    }

    if (detailsLoading && !details) {
      return (
        <View style={styles.detailLoader}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />

          <Text style={styles.loadingText}>
            Loading tax details...
          </Text>
        </View>
      );
    }

    if (detailsError && !details) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            {detailsError}
          </Text>

          <Pressable
            onPress={() => loadTaxDetails(propertyId, activeTab)}
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      );
    }

    if (!details && activeTab !== 'corrections') {
      return null;
    }

    switch (activeTab) {
      case 'assessment':
        return (
          <PropertyTaxAssessmentScreen
            summary={details?.summary ?? null}
            property={details?.property ?? null}
            demands={details?.demands ?? []}
            years={details?.years ?? []}
            renderApiData={renderApiData}
          />
        );

      case 'collection':
        return (
          <PropertyTaxCollectionScreen
            demands={details?.demands ?? []}
            payments={details?.payments ?? []}
            renderApiData={renderApiData}
          />
        );

      case 'records':
        return (
          <PropertyTaxRecordsScreen
            payments={details?.payments ?? []}
            receipts={details?.receipts ?? []}
            renderApiData={renderApiData}
          />
        );

      case 'corrections':
        return <PropertyTaxCorrectionsScreen />;

      default:
        return null;
    }
  };

  // ------------------------------------------------
  // MAIN UI
  // ------------------------------------------------

  return (
    <View style={styles.container}>
      <MnpCard style={styles.mainCard}>
        <View style={styles.sectionHeader}>
          <View style={styles.headerInfo}>
            <MnpSectionTitle
              title={t('citizenProperty.title')}
              subtitle={t('citizenProperty.subtitle')}
            />
          </View>

          <Pressable
            style={styles.refreshButton}
            disabled={refreshing}
            onPress={() => {
              setRefreshing(true);
              setTaxDetails({});
              setPropertyTaxConfigurations({});
              setPropertyTaxBills({});
              setExpandedPropertyId(null);
              loadProperties(false);
            }}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <RefreshCw
                size={17}
                color={colors.primary}
              />
            )}
          </Pressable>
        </View>

        <Pressable
          style={styles.addPropertyButton}
          onPress={() => setShowPropertyForm(true)}
        >
          <Plus size={18} color={colors.onPrimary} />

          <Text style={styles.addPropertyButtonText}>
            {t('citizenProperty.addProperty')}
          </Text>
        </Pressable>

        <View style={styles.countRow}>
          <Text style={styles.countLabel}>
            {t('citizenProperty.totalProperties')}
          </Text>

          <View style={styles.countBadge}>
            <Text style={styles.countValue}>
              {properties.length}
            </Text>
          </View>
        </View>

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={() => loadProperties()}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {!error && properties.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Building2
                size={35}
                color={colors.primary}
              />
            </View>

            <Text style={styles.emptyTitle}>
              {t('citizenProperty.empty.title')}
            </Text>

            <Text style={styles.emptyMessage}>
              {t('citizenProperty.empty.message')}
            </Text>
          </View>
        )}

        {properties.map((property, index) => {
          const propertyId = Number(
            getField(property, ['propertyId', 'id'], 0),
          );

          const idString = String(propertyId);

          const propertyNumber = getField(
            property,
            ['propertyNumber'],
          );

          const propertyType = getField(
            property,
            ['propertyType'],
          );

          const propertyAddress = getField(
            property,
            ['propertyAddress', 'address'],
          );

          const status = getField(
            property,
            ['propertyStatus'],
            String(getField(property, ['isActive'], true)).toLowerCase() ===
              'false'
              ? 'Inactive'
              : 'Active',
          );

          const taxConfiguration =
            propertyTaxConfigurations[idString];

          const annualTax = getApprovedAnnualTax(taxConfiguration);

        // Property Tax Collection Summary
const collectionSummary =
  propertyTaxCollectionSummaries[idString];

// Net Collection
const netCollection = Number(
  collectionSummary?.genuineConfirmedNetAllocations ??
  0
);

// Outstanding
const outstanding = Number(
  collectionSummary?.authoritativeOutstanding ??
  collectionSummary?.currentOutstanding ??
  0
);

          const isExpanded =
            expandedPropertyId === idString;

          return (
            <View
              key={`${idString}-${index}`}
              style={styles.propertyCard}
            >
              <View style={styles.propertyHeader}>
                <View style={styles.propertyHeading}>
                  <Text style={styles.propertyNumber}>
                    {String(propertyNumber)}
                  </Text>

                  <Text style={styles.propertySubHeader}>
                    {translateDisplayValue(status, t)}
                    {' · '}
                    {translateDisplayValue(propertyType, t)}
                  </Text>

                  <Text style={styles.propertyAddress}>
                    {String(propertyAddress)}
                  </Text>
                </View>

                <View style={styles.taxItem}>
                  <Text style={styles.taxLabel}>
                    मंजूर कर (Annual Tax)
                  </Text>

                  <Text style={styles.taxValue}>
                    {formatCurrency(annualTax, i18n.language)}
                  </Text>
                </View>

                <View style={styles.taxItem}>
                  <Text style={styles.taxLabel}>
                    निव्वळ वसुली (Net)
                  </Text>

                  <Text style={styles.taxValue}>
                    {formatCurrency(netCollection, i18n.language)}
                  </Text>
                </View>

                <View style={styles.taxItem}>
                  <Text style={styles.taxLabel}>
                    थकबाकी (Outstanding)
                  </Text>

                  <Text style={styles.taxValue}>
                    {formatCurrency(outstanding, i18n.language)}
                  </Text>
                </View>

                <Pressable
                  style={styles.reviewTaxButton}
                  onPress={() => handleReviewTax(propertyId)}
                >
                  <ReceiptText
                    size={16}
                    color="#FFFFFF"
                  />

                  <Text style={styles.reviewTaxText}>
                    कर तपासणी (Review Tax)
                  </Text>
                </Pressable>

               
              </View>

              {isExpanded && (
                <View style={styles.expandedPanel}>
                  <View style={styles.tabsContainer}>
                    {showLeftArrow && (
                      <Pressable
                        style={styles.tabArrowButton}
                        onPress={() => scrollTabs('left')}
                      >
                        <ChevronLeft
                          size={22}
                          color={colors.primary}
                          strokeWidth={2.5}
                        />
                      </Pressable>
                    )}

                    <ScrollView
                      ref={tabsScrollRef}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={styles.tabsScroll}
                      contentContainerStyle={styles.tabsContent}
                      onLayout={handleTabsLayout}
                      onContentSizeChange={
                        handleTabsContentSizeChange
                      }
                      onScroll={handleTabsScroll}
                      scrollEventThrottle={16}
                    >
                      {TAX_TABS.map(tab => {
                        const selected = activeTab === tab.key;

                        return (
                          <Pressable
                            key={tab.key}
                            style={[
                              styles.tabButton,
                              selected && styles.activeTab,
                            ]}
                            onPress={() =>
                              handleTabChange(propertyId, tab.key)
                            }
                          >
                            <Text
                              style={[
                                styles.tabText,
                                selected && styles.activeTabText,
                              ]}
                              numberOfLines={1}
                            >
                              {tab.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>

                    {showRightArrow && (
                      <Pressable
                        style={styles.tabArrowButton}
                        onPress={() => scrollTabs('right')}
                      >
                        <ChevronRight
                          size={22}
                          color={colors.primary}
                          strokeWidth={2.5}
                        />
                      </Pressable>
                    )}
                  </View>

                  <View style={styles.panelDivider} />

                  {renderTaxPanel(propertyId)}
                </View>
              )}
            </View>
          );
        })}
      </MnpCard>
    </View>
  );
};

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },

  mainCard: {
    padding: 14,
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 12,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerInfo: {
    flex: 1,
  },

  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addPropertyButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 12,
  },

  addPropertyButtonText: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.extrabold,
  },

  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    marginBottom: 12,
  },

  countLabel: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },

  countBadge: {
    minWidth: 28,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },

  countValue: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.primary,
  },

  centerContainer: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 12,
    color: colors.textSecondary,
  },

  errorBox: {
    backgroundColor: colors.errorSurface,
    padding: 13,
    borderRadius: 10,
    marginVertical: 10,
  },

  errorText: {
    color: colors.errorText,
    fontSize: 12,
  },

  retryText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },

  emptyContainer: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 10,
    marginTop: 5,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyMessage: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },

  propertyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    padding: 12,
    marginTop: 12,
  },

  propertyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },

  propertyHeading: {
    flex: 1,
    minWidth: 150,
  },

  propertyNumber: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '900',
  },

  propertySubHeader: {
    fontSize: 12,
    color: colors.textPrimary,
    marginTop: 5,
  },

  propertyAddress: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 6,
  },

  taxItem: {
    flex: 1,
    minWidth: 90,
  },

  taxLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    lineHeight: 16,
  },

  taxValue: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '900',
    marginTop: 5,
  },

  reviewTaxButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: '#1E40AF',
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 9,
  },

  reviewTaxText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },

  collapseButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
  },

  collapseText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },

  expandedPanel: {
    marginTop: 16,
  },

  tabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minHeight: 48,
  },

  tabsScroll: {
    flex: 1,
  },

  tabsContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tabArrowButton: {
    width: 32,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 7,
    marginHorizontal: 2,
  },

  tabButton: {
    paddingHorizontal: 13,
    paddingVertical: 13,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  activeTab: {
    borderBottomColor: '#1976D2',
  },

  tabText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },

  activeTabText: {
    color: '#1976D2',
    fontWeight: '900',
  },

  panelDivider: {
    height: 1,
    backgroundColor: colors.divider,
  },

  detailContent: {
    paddingVertical: 14,
    gap: 12,
  },

  detailHeading: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '900',
    marginTop: 7,
  },

  detailSubHeading: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '800',
    marginTop: 8,
  },

  dataContainer: {
    gap: 9,
  },

  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.divider,
  },

  dataLabel: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },

  dataValue: {
    flex: 1,
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'right',
  },

  detailLoader: {
    minHeight: 130,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyDetailText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 20,
  },

  successBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 8,
  },

  successText: {
    color: '#2E7D32',
    fontSize: 14,
    fontWeight: '500',
  },
});
