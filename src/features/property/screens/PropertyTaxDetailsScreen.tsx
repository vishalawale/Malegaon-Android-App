import React, {useCallback, useEffect, useState} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {
  Building2,
  RefreshCw,
  LayoutDashboard,
  ClipboardList,
  Wallet,
  ReceiptText,
  FileEdit,
} from 'lucide-react-native';

import {useNavigation, useRoute} from '@react-navigation/native';

import {
  colors,
  radius,
  spacing,
} from '@shared/theme';

import {MnpAppHeader} from '@shared/components';

import PropertyTaxAssessmentScreen from
  '@features/property/PropertyTaxTab/PropertyTaxAssessmentScreen';

import PropertyTaxCollectionScreen from
  '@features/property/PropertyTaxTab/PropertyTaxCollectionScreen';

import PropertyTaxRecordsScreen from
  '@features/property/PropertyTaxTab/PropertyTaxRecordsScreen';

import PropertyTaxCorrectionsScreen from
  '@features/property/PropertyTaxTab/PropertyTaxCorrectionsScreen';

import {propertyCitizenTaxApi} from
  '@features/property/services/propertyCitizenTaxApi';

import {propertyTaxBillApi} from
  '@features/property/services/propertyTaxBillApi';

import {propertyTaxCollectionApi} from
  '@features/property/services/propertyTaxCollectionApi';

type TaxTab =
  | 'overview'
  | 'assessment'
  | 'collection'
  | 'records'
  | 'corrections';

const TAX_TABS: {
  key: TaxTab;
  label: string;
  Icon: React.ComponentType<any>;
}[] = [
  {
    key: 'overview',
    label: 'Overview',
    Icon: LayoutDashboard,
  },
  {
    key: 'assessment',
    label: 'Assessment',
    Icon: ClipboardList,
  },
  {
    key: 'collection',
    label: 'Collection',
    Icon: Wallet,
  },
  {
    key: 'records',
    label: 'Records',
    Icon: ReceiptText,
  },
  {
    key: 'corrections',
    label: 'Corrections',
    Icon: FileEdit,
  },
];

const getField = (
  item: any,
  keys: string[],
  fallback: any = '—',
): any => {
  if (!item || typeof item !== 'object') {
    return fallback;
  }

  const actualKey = Object.keys(item).find(key =>
    keys.some(expected => key.toLowerCase() === expected.toLowerCase()),
  );

  const value = actualKey ? item[actualKey] : undefined;

  return value !== undefined &&
    value !== null &&
    String(value).trim() !== ''
    ? value
    : fallback;
};

const getDeepField = (
  source: any,
  keys: string[],
  fallback: any = '—',
  depth = 0,
): any => {
  if (!source || typeof source !== 'object' || depth > 5) {
    return fallback;
  }

  const actualKey = Object.keys(source).find(key =>
    keys.some(expected => expected.toLowerCase() === key.toLowerCase()),
  );

  if (actualKey) {
    const value = source[actualKey];

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ''
    ) {
      return value;
    }
  }

  for (const value of Object.values(source)) {
    if (value && typeof value === 'object') {
      const result = getDeepField(value, keys, undefined, depth + 1);

      if (result !== undefined) {
        return result;
      }
    }
  }

  return fallback;
};

const formatCurrency = (value: any) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return '—';
  }

  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (value: any) => {
  if (!value || value === '—') {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const extractArray = (response: any): any[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const keys = [
    'data',
    'items',
    'result',
    'results',
    'records',
    'bills',
    'payments',
    'receipts',
    'properties',
    'value',
  ];

  for (const expected of keys) {
    const actualKey = Object.keys(response).find(
      key => key.toLowerCase() === expected.toLowerCase(),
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

  return [];
};

const findNestedArray = (
  source: any,
  keys: string[],
  depth = 0,
): any[] => {
  if (!source || typeof source !== 'object' || depth > 6) {
    return [];
  }

  for (const key of Object.keys(source)) {
    if (
      keys.some(expected => expected.toLowerCase() === key.toLowerCase()) &&
      Array.isArray(source[key])
    ) {
      return source[key];
    }
  }

  for (const value of Object.values(source)) {
    if (value && typeof value === 'object') {
      const result = findNestedArray(value, keys, depth + 1);

      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: any;
}) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>

    <Text style={styles.detailValue} numberOfLines={2}>
      {String(value ?? '—')}
    </Text>
  </View>
);

const PropertyTaxDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {property, citizen} = route.params || {};

  const propertyId = Number(
    getField(property, ['propertyId', 'id'], 0),
  );

  const [activeTab, setActiveTab] = useState<TaxTab>('overview');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [summary, setSummary] = useState<any>(null);
  const [demands, setDemands] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);

  const [collectionSummary, setCollectionSummary] =
    useState<any>(null);

  const propertyNumber = getField(property, ['propertyNumber']);

  const propertyType = getField(property, ['propertyType']);

  const propertyAddress = getField(
    property,
    ['propertyAddress', 'address'],
  );

  const propertyStatus = getField(
    property,
    ['propertyStatus'],
    String(getField(property, ['isActive'], true)).toLowerCase() ===
      'false'
      ? 'Inactive'
      : 'Active',
  );

  const ownerName = getField(
    property,
    ['ownerName', 'citizenName', 'fullName'],
    getField(citizen, ['name', 'citizenName', 'fullName']),
  );

  // LOAD PROPERTY TAX DETAILS
  const loadTaxDetails = useCallback(
    async (showLoader = true) => {
      if (!Number.isFinite(propertyId) || propertyId <= 0) {
        setError('Invalid property ID.');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (showLoader) {
          setLoading(true);
        }

        setError('');

        const [
          configurationResponse,
          billsResponse,
          collectionResponse,
        ] = await Promise.all([
          propertyCitizenTaxApi
            .getPropertyTaxConfiguration(propertyId)
            .catch((apiError: any) => {
              console.log(
                'PROPERTY CONFIGURATION ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return null;
            }),

          propertyTaxBillApi
            .getAllPropertyTaxBills()
            .catch((apiError: any) => {
              console.log(
                'PROPERTY BILLS ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return [];
            }),

          propertyTaxCollectionApi
            .getPropertyCollectionSummary(propertyId)
            .catch((apiError: any) => {
              console.log(
                'PROPERTY COLLECTION ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return null;
            }),
        ]);

        setSummary(configurationResponse);
        setCollectionSummary(collectionResponse);

        const allBills = extractArray(billsResponse);

        const propertyBills = allBills.filter(item => {
          const billPropertyId = Number(
            getField(item, ['propertyId'], 0),
          );

          return billPropertyId === propertyId;
        });

        setDemands(propertyBills);

        const paymentList = findNestedArray(
          collectionResponse,
          [
            'payments',
            'paymentRecords',
            'transactions',
            'collections',
          ],
        );

        const receiptList = findNestedArray(
          collectionResponse,
          [
            'receipts',
            'receiptRecords',
            'paymentReceipts',
          ],
        );

        setPayments(paymentList);
        setReceipts(receiptList);

        if (
          !configurationResponse &&
          propertyBills.length === 0 &&
          !collectionResponse
        ) {
          setError(
            'Property tax information is currently unavailable.',
          );
        }
      } catch (apiError: any) {
        console.log(
          'PROPERTY TAX DETAILS ERROR:',
          apiError?.response?.data ?? apiError,
        );

        setError(
          apiError?.response?.data?.message ||
            apiError?.message ||
            'Unable to load property tax details.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [propertyId],
  );

  useEffect(() => {
    loadTaxDetails();
  }, [loadTaxDetails]);

  const handleRefresh = () => {
    if (refreshing) {
      return;
    }

    setRefreshing(true);
    loadTaxDetails(false);
  };

  // API DATA RENDER
  const renderApiData = (data: any) => {
    if (
      data === null ||
      data === undefined ||
      (Array.isArray(data) && data.length === 0)
    ) {
      return (
        <Text style={styles.emptyText}>
          Information not available.
        </Text>
      );
    }

    if (Array.isArray(data)) {
      return (
        <View style={styles.apiList}>
          {data.map((item, index) => {
            if (!item || typeof item !== 'object') {
              return null;
            }

            return (
              <View
                key={String(
                  getField(
                    item,
                    [
                      'propertyTaxBillId',
                      'paymentId',
                      'receiptId',
                      'id',
                    ],
                    index,
                  ),
                )}
                style={styles.apiItem}>
                {Object.entries(item).map(([key, value]) => {
                  if (
                    value === null ||
                    value === undefined ||
                    typeof value === 'object'
                  ) {
                    return null;
                  }

                  return (
                    <View key={key} style={styles.apiRow}>
                      <Text style={styles.apiLabel}>
                        {key.replace(/([A-Z])/g, ' $1')}
                      </Text>

                      <Text style={styles.apiValue}>
                        {String(value)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      );
    }

    if (typeof data === 'object') {
      return (
        <View style={styles.apiItem}>
          {Object.entries(data).map(([key, value]) => {
            if (
              value === null ||
              value === undefined ||
              typeof value === 'object'
            ) {
              return null;
            }

            return (
              <View key={key} style={styles.apiRow}>
                <Text style={styles.apiLabel}>
                  {key.replace(/([A-Z])/g, ' $1')}
                </Text>

                <Text style={styles.apiValue}>
                  {String(value)}
                </Text>
              </View>
            );
          })}
        </View>
      );
    }

    return <Text style={styles.apiValue}>{String(data)}</Text>;
  };

  // TAB CONTENT
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'overview': {
        const annualTax = getDeepField(
          summary,
          [
            'approvedAnnualTotal',
            'annualAmount',
            'approvedAnnualAmount',
            'annualTax',
          ],
          getField(property, ['annualTax', 'approvedAnnualTax'], 0),
        );

        const netCollection = getDeepField(
          collectionSummary,
          [
            'genuineConfirmedNetAllocations',
            'confirmedNetAllocations',
            'netCollection',
            'totalCollection',
          ],
          0,
        );

        const outstanding = getDeepField(
          collectionSummary,
          [
            'authoritativeOutstanding',
            'currentOutstanding',
            'outstandingAmount',
            'totalOutstanding',
          ],
          0,
        );

        const area = getField(
          property,
          [
            'areaSqFt',
            'propertyArea',
            'builtUpArea',
            'plotArea',
            'area',
          ],
        );

        const wardName = getField(
          property,
          ['wardName'],
          getField(citizen, ['wardName']),
        );

        const effectiveDate = getDeepField(
          summary,
          ['effectiveFrom', 'assessmentDate'],
        );

        const taxStatus = getDeepField(
          summary,
          ['status', 'configurationStatus', 'taxStatus'],
          'Not Available',
        );

        const pendingDemands = demands.filter(item => {
          const status = String(
            getField(item, ['status'], ''),
          ).toLowerCase();

          return ['pending', 'unpaid', 'blocked'].includes(status);
        }).length;

        return (
          <View style={styles.overviewContent}>
            <View style={styles.overviewCard}>
              <Text style={styles.overviewHeading}>
                Property Details
              </Text>

              <Text style={styles.overviewPropertyNumber}>
                {propertyNumber}
              </Text>

              <DetailRow label="Property Type" value={propertyType} />
              <DetailRow label="Owner Name" value={ownerName} />
              <DetailRow label="Ward" value={wardName} />
              <DetailRow label="Address" value={propertyAddress} />
              <DetailRow label="Area (Sq. ft.)" value={area} />
              <DetailRow label="Status" value={propertyStatus} />
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewHeading}>
                Tax Configuration
              </Text>

              <Text style={styles.overviewLabel}>
                Approved Annual Property Tax
              </Text>

              <Text style={styles.overviewAmount}>
                {formatCurrency(annualTax)}
              </Text>

              <DetailRow label="Tax Status" value={taxStatus} />

              <DetailRow
                label="Effective From"
                value={formatDate(effectiveDate)}
              />
            </View>

            <View style={styles.overviewCard}>
              <Text style={styles.overviewHeading}>
                Tax Collection
              </Text>

              <View style={styles.collectionInfo}>
                <Text style={styles.overviewLabel}>
                  Net Collection
                </Text>

                <Text style={styles.overviewAmount}>
                  {formatCurrency(netCollection)}
                </Text>
              </View>

              <View style={styles.collectionInfo}>
                <Text style={styles.overviewLabel}>
                  Outstanding Amount
                </Text>

                <Text
                  style={[
                    styles.overviewAmount,
                    Number(outstanding) > 0
                      ? styles.outstandingAmount
                      : styles.noOutstanding,
                  ]}>
                  {formatCurrency(outstanding)}
                </Text>
              </View>

              <DetailRow
                label="Pending Demands"
                value={pendingDemands}
              />

              <Text
                style={
                  Number(outstanding) > 0
                    ? styles.outstandingText
                    : styles.noOutstandingText
                }>
                {Number(outstanding) > 0
                  ? 'Outstanding balance is pending.'
                  : 'No outstanding balance to collect.'}
              </Text>
            </View>
          </View>
        );
      }

      case 'assessment':
        return (
          <PropertyTaxAssessmentScreen
            summary={summary}
            property={property}
            demands={demands}
            years={[]}
            renderApiData={renderApiData}
          />
        );

    case 'collection':
  return (
    <PropertyTaxCollectionScreen
      collectionSummary={collectionSummary}
    />
  );
      case 'records':
        return (
          <PropertyTaxRecordsScreen
            payments={payments}
            receipts={receipts}
            renderApiData={renderApiData}
          />
        );

      case 'corrections':
        return <PropertyTaxCorrectionsScreen />;

      default:
        return null;
    }
  };

  // PROPERTY NOT AVAILABLE
  if (!property) {
    return (
      <SafeAreaView
        style={styles.emptyScreen}
        edges={['top', 'bottom']}>

        <Text style={styles.emptyText}>
          Property information not available.
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'bottom']}>

      <View style={styles.container}>

        {/* FIXED HEADER */}
        <MnpAppHeader
          title="Property Tax Details"
          subtitle="मालमत्ता कर तपशील"
          showBackButton
          onBackPress={() => navigation.goBack()}
          rightIcon={
            <Pressable
              onPress={handleRefresh}
              disabled={refreshing}
              style={styles.headerRefreshButton}
              accessibilityRole="button"
              accessibilityLabel="Refresh property tax details">

              {refreshing ? (
                <ActivityIndicator
                  size="small"
                  color={colors.onPrimary}
                />
              ) : (
                <RefreshCw
                  size={20}
                  color={colors.onPrimary}
                />
              )}
            </Pressable>
          }
        />

        {/* FIXED PROPERTY INFORMATION CARD */}
        <View style={styles.propertyCard}>
          <View style={styles.propertyCardHeader}>
            <View style={styles.buildingIcon}>
              <Building2 size={25} color={colors.primary} />
            </View>

            <View style={styles.propertyTitleContainer}>
              <Text style={styles.propertyNumber}>
                {propertyNumber}
              </Text>

              <Text style={styles.propertyType}>
                {propertyType}
              </Text>
            </View>

            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {propertyStatus}
              </Text>
            </View>
          </View>

          <View style={styles.propertyDivider} />

          <DetailRow label="Property Number" value={propertyNumber} />
          <DetailRow label="Property Type" value={propertyType} />
          <DetailRow label="Owner Name" value={ownerName} />
          <DetailRow label="Address" value={propertyAddress} />
        </View>

        {/* MIDDLE SCROLL CONTENT */}
        <View style={styles.middleContent}>
          <ScrollView
            style={styles.contentScroll}
            contentContainerStyle={styles.contentScrollContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                />

                <Text style={styles.loadingText}>
                  Loading property tax details...
                </Text>
              </View>
            ) : (
              <>
                {error !== '' && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{error}</Text>

                    <Pressable onPress={() => loadTaxDetails()}>
                      <Text style={styles.retryText}>Retry</Text>
                    </Pressable>
                  </View>
                )}

                <View style={styles.tabContent}>
                  {renderActiveTab()}
                </View>
              </>
            )}
          </ScrollView>
        </View>

        {/* FIXED BOTTOM TABS WITH ICONS */}
        <View style={styles.bottomTabsWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsContent}
            keyboardShouldPersistTaps="handled">

            {TAX_TABS.map(tab => {
              const selected = activeTab === tab.key;
              const Icon = tab.Icon;

              return (
                <Pressable
                  key={tab.key}
                  style={[
                    styles.tabButton,
                    selected && styles.activeTabButton,
                  ]}
                  onPress={() => setActiveTab(tab.key)}
                  accessibilityRole="tab"
                  accessibilityState={{selected}}>

                  <Icon
                    size={23}
                    strokeWidth={selected ? 2.8 : 2.1}
                    color={
                      selected
                        ? colors.primary
                        : colors.textSecondary
                    }
                  />

                  <Text
                    numberOfLines={1}
                    style={[
                      styles.tabText,
                      selected && styles.activeTabText,
                    ]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.brand,
  },

  container: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.background,
  },

  // HEADER
  headerRefreshButton: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.onPrimaryOverlay,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // PROPERTY CARD
  propertyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },

  propertyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  buildingIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  propertyTitleContainer: {
    flex: 1,
    marginLeft: 12,
  },

  propertyNumber: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '900',
  },

  propertyType: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },

  statusBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  statusText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },

  propertyDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 10,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 7,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.divider,
  },

  detailLabel: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 13,
    marginRight: 10,
  },

  detailValue: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },

  // MIDDLE SCROLL
  middleContent: {
    flex: 1,
    minHeight: 0,
  },

  contentScroll: {
    flex: 1,
  },

  contentScrollContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    flexGrow: 1,
  },

  tabContent: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexGrow: 1,
  },

  // BOTTOM TABS
  bottomTabsWrapper: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 7,
    paddingBottom: spacing.sm,
  },

  tabsContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xs,
    gap: 5,
  },

  tabButton: {
    minWidth: 90,
    minHeight: 72,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },

  activeTabButton: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },

  tabText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },

  activeTabText: {
    color: colors.primary,
    fontWeight: '900',
  },

  // OVERVIEW
  overviewContent: {
    paddingVertical: 4,
  },

  overviewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 12,
  },

  overviewHeading: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 12,
  },

  overviewPropertyNumber: {
    fontSize: 15,
    fontWeight: '900',
    color: colors.primary,
    marginBottom: 8,
  },

  overviewLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 5,
  },

  overviewAmount: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 10,
  },

  collectionInfo: {
    marginBottom: 12,
  },

  outstandingAmount: {
    color: colors.errorText,
  },

  noOutstanding: {
    color: colors.primary,
  },

  outstandingText: {
    fontSize: 13,
    color: colors.errorText,
    marginTop: 8,
  },

  noOutstandingText: {
    fontSize: 13,
    color: colors.primary,
    marginTop: 8,
  },

  // LOADING
  loadingContainer: {
    flex: 1,
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 10,
  },

  // ERROR
  errorBox: {
    backgroundColor: colors.errorSurface,
    padding: 13,
    borderRadius: 10,
    marginBottom: 12,
  },

  errorText: {
    color: colors.errorText,
    fontSize: 13,
  },

  retryText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 8,
  },

  // API DATA
  apiList: {
    paddingBottom: 5,
  },

  apiItem: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 10,
    marginTop: 8,
  },

  apiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },

  apiLabel: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    marginRight: 8,
  },

  apiValue: {
    flex: 1,
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'right',
  },

  // EMPTY SCREEN
  emptyScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },

  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 8,
  },

  backButton: {
    marginTop: 15,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },

  backButtonText: {
    color: colors.onPrimary,
    fontWeight: '800',
  },
});

export default PropertyTaxDetailsScreen;