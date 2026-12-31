
import React, {useCallback, useEffect, useState} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import {
  ArrowLeft,
  Building2,
  RefreshCw,
} from 'lucide-react-native';

import {useNavigation, useRoute} from '@react-navigation/native';

import {
  colors,
  radius,
  spacing,
} from '@shared/theme';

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

const TAX_TABS: {key: TaxTab; label: string}[] = [
  {key: 'overview', label: 'Overview'},
  {key: 'assessment', label: 'Assessment'},
  {key: 'collection', label: 'Collection'},
  {key: 'records', label: 'Records'},
  {key: 'corrections', label: 'Corrections'},
];

const getDeepField = (
  source: any,
  keys: string[],
  fallback: any = '—',
  depth = 0,
): any => {
  if (
    !source ||
    typeof source !== 'object' ||
    depth > 5
  ) {
    return fallback;
  }

  const actualKey = Object.keys(source).find(key =>
    keys.some(
      expected =>
        expected.toLowerCase() === key.toLowerCase(),
    ),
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
      const result = getDeepField(
        value,
        keys,
        undefined,
        depth + 1,
      );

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

const getField = (
  item: any,
  keys: string[],
  fallback: any = '—',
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
  if (
    !source ||
    typeof source !== 'object' ||
    depth > 6
  ) {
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
      const result = findNestedArray(
        value,
        keys,
        depth + 1,
      );

      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
};

const PropertyTaxDetailsScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {property, citizen} = route.params || {};

  const propertyId = Number(
    getField(property, ['propertyId', 'id'], 0),
  );

  const [activeTab, setActiveTab] =
    useState<TaxTab>('overview');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [summary, setSummary] = useState<any>(null);
  const [demands, setDemands] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [collectionSummary, setCollectionSummary] =
    useState<any>(null);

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

  const propertyStatus = getField(
    property,
    ['propertyStatus'],
    String(
      getField(property, ['isActive'], true),
    ).toLowerCase() === 'false'
      ? 'Inactive'
      : 'Active',
  );

  const ownerName = getField(
    property,
    ['ownerName', 'citizenName', 'fullName'],
    getField(
      citizen,
      ['name', 'citizenName', 'fullName'],
    ),
  );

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

        // Configuration API
        const configurationPromise =
          propertyCitizenTaxApi
            .getPropertyTaxConfiguration(propertyId)
            .catch((apiError: any) => {
              console.log(
                'PROPERTY TAX CONFIGURATION ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return null;
            });

        // All property tax bills
        const billsPromise =
          propertyTaxBillApi
            .getAllPropertyTaxBills()
            .catch((apiError: any) => {
              console.log(
                'PROPERTY TAX BILLS ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return [];
            });

        // Collection summary
        const collectionPromise =
          propertyTaxCollectionApi
            .getPropertyCollectionSummary(propertyId)
            .catch((apiError: any) => {
              console.log(
                'PROPERTY COLLECTION ERROR:',
                apiError?.response?.data ?? apiError,
              );
              return null;
            });

        const [
          configurationResponse,
          billsResponse,
          collectionResponse,
        ] = await Promise.all([
          configurationPromise,
          billsPromise,
          collectionPromise,
        ]);

        setSummary(configurationResponse);
        setCollectionSummary(collectionResponse);

        // Filter bills for selected property.
        const allBills = extractArray(billsResponse);

        const propertyBills = allBills.filter(item => {
          const billPropertyId = Number(
            getField(item, ['propertyId'], 0),
          );

          return billPropertyId === propertyId;
        });

        setDemands(propertyBills);

        // Get payments and receipts from collection response.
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
    setRefreshing(true);
    loadTaxDetails(false);
  };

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
          {data.map((item, index) => (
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
              style={styles.apiItem}
            >
              {Object.entries(item).map(([key, value]) => {
                if (
                  value === null ||
                  value === undefined ||
                  typeof value === 'object'
                ) {
                  return null;
                }

                return (
                  <View
                    key={key}
                    style={styles.apiRow}
                  >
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
          ))}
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
              <View
                key={key}
                style={styles.apiRow}
              >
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

    return (
      <Text style={styles.apiValue}>
        {String(data)}
      </Text>
    );
  };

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
    getField(
      property,
      ['annualTax', 'approvedAnnualTax'],
    ),
  );

  const netCollection = getDeepField(
    collectionSummary,
    [
      'netCollection',
      'totalCollection',
      'totalCollected',
      'collectedAmount',
    ],
    getDeepField(
      property,
      ['netCollection'],
      0,
    ),
  );

  const outstanding = getDeepField(
    collectionSummary,
    [
      'outstandingAmount',
      'totalOutstanding',
      'balanceAmount',
      'remainingAmount',
      'pendingAmount',
    ],
    getDeepField(
      property,
      ['outstandingAmount'],
      0,
    ),
  );

  const area = getField(
    property,
    ['area', 'propertyArea', 'areaSqFt', 'builtUpArea'],
  );

  const wardName = getField(
    property,
    ['wardName'],
    getField(citizen, ['wardName']),
  );

  const effectiveDate = getDeepField(
    summary,
    [
      'effectiveFrom',
      'taxAssessmentEffectiveFrom',
      'assessmentDate',
    ],
    '—',
  );

  const taxStatus = getDeepField(
    summary,
    [
      'status',
      'configurationStatus',
      'taxStatus',
    ],
    'None current',
  );

  const pendingDemands = demands.filter(item => {
    const status = String(
      getField(item, ['status'], ''),
    ).toLowerCase();

    return (
      status === 'pending' ||
      status === 'unpaid' ||
      status === 'blocked'
    );
  }).length;

  return (
    <View style={styles.overviewContent}>

      {/* OWNER AND WARD */}
      <Text style={styles.overviewOwner}>
        मालक (Owner) : {ownerName}
        {'  ·  '}
        प्रभाग (Ward) {wardName}
      </Text>

      {/* PROPERTY DETAILS */}
      <View style={styles.overviewProperty}>
        <Text style={styles.overviewPropertyNumber}>
          {propertyNumber}
        </Text>

        <Text style={styles.overviewText}>
          {propertyType} · {propertyStatus}
        </Text>

        <Text style={styles.overviewText}>
          {propertyAddress}
        </Text>

        <Text style={styles.overviewText}>
          क्षेत्रफळ (Sq. ft.) : {area}
        </Text>

        <Text style={styles.overviewText}>
          कर आकारणी लागू दिनांक (Tax Assessment Effective From)
          {' '}
          {formatDate(effectiveDate)}
        </Text>
      </View>

      {/* APPROVED ANNUAL TAX */}
      <View style={styles.overviewSection}>
        <Text style={styles.overviewHeading}>
          मंजूर वार्षिक मालमत्ता कर
          {' '}
          (Approved annual Property Tax)
        </Text>

        <Text style={styles.overviewAmount}>
          {formatCurrency(annualTax)}
        </Text>
      </View>

      {/* TAX STATUS */}
      <View style={styles.overviewSection}>
        <Text style={styles.overviewText}>
          कर स्थिती (Tax status) : {taxStatus}
        </Text>

        <Text style={styles.overviewText}>
          मसुदा (Draft)
        </Text>
      </View>

      {/* COLLECTION SUMMARY */}
      <View style={styles.overviewSection}>
        <Text style={styles.overviewHeading}>
          कर वसुली (Collection) ·
          {' '}
          {Number(outstanding) > 0
            ? 'थकबाकी आहे (Outstanding)'
            : 'थकबाकी नाही (No outstanding)'}
        </Text>

        <Text style={styles.overviewAmount}>
          Net Collection : {formatCurrency(netCollection)}
        </Text>

        <Text
          style={[
            styles.overviewOutstanding,
            Number(outstanding) === 0 &&
              styles.noOutstanding,
          ]}
        >
          {Number(outstanding) > 0
            ? `Outstanding balance: ${formatCurrency(outstanding)}`
            : 'No outstanding balance to collect.'}
        </Text>

        <Text style={styles.overviewText}>
          प्रलंबित (Pending) · {pendingDemands}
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
            demands={demands}
            payments={payments}
            renderApiData={renderApiData}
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

  if (!property) {
    return (
      <View style={styles.emptyScreen}>
        <Text style={styles.emptyText}>
          Property information not available.
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={styles.backIconButton}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft
              size={21}
              color={colors.textPrimary}
            />
          </Pressable>

          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>
              Property Tax Details
            </Text>

            <Text style={styles.headerSubtitle}>
              मालमत्ता कर तपशील
            </Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            disabled={refreshing}
            onPress={handleRefresh}
          >
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
              />
            ) : (
              <RefreshCw
                size={18}
                color={colors.primary}
              />
            )}
          </Pressable>
        </View>

        {/* PROPERTY DETAILS */}
        <View style={styles.propertyCard}>
          <View style={styles.propertyCardHeader}>
            <View style={styles.buildingIcon}>
              <Building2
                size={23}
                color={colors.primary}
              />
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

          <DetailRow
            label="Property Number"
            value={propertyNumber}
          />

          <DetailRow
            label="Property Type"
            value={propertyType}
          />

          <DetailRow
            label="Owner Name"
            value={ownerName}
          />

          <DetailRow
            label="Address"
            value={propertyAddress}
          />
        </View>

        {/* LOADING */}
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
                <Text style={styles.errorText}>
                  {error}
                </Text>

                <Pressable onPress={() => loadTaxDetails()}>
                  <Text style={styles.retryText}>
                    Retry
                  </Text>
                </Pressable>
              </View>
            )}

            {/* TAX TABS */}
            <View style={styles.tabsCard}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsContent}
              >
                {TAX_TABS.map(tab => {
                  const selected = activeTab === tab.key;

                  return (
                    <Pressable
                      key={tab.key}
                      style={[
                        styles.tabButton,
                        selected && styles.activeTabButton,
                      ]}
                      onPress={() => setActiveTab(tab.key)}
                    >
                      <Text
                        style={[
                          styles.tabText,
                          selected && styles.activeTabText,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* TAB CONTENT */}
            <View style={styles.tabContent}>
              {renderActiveTab()}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: any;
}) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>
      {label}
    </Text>

    <Text style={styles.detailValue}>
      {String(value ?? '—')}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollContent: {
    padding: spacing.md,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  headerTextContainer: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.textPrimary,
  },

  headerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },

  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  propertyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },

  propertyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  buildingIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  propertyTitleContainer: {
    flex: 1,
    marginLeft: 10,
  },

  propertyNumber: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '900',
  },

  propertyType: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  statusBadge: {
    backgroundColor: colors.primaryLight,
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  statusText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },

  propertyDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 13,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.divider,
  },

  detailLabel: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 12,
  },

  detailValue: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'right',
  },

  tabsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 14,
  },

  tabsContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tabButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },

  activeTabButton: {
    borderBottomColor: colors.primary,
  },

  tabText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },

  activeTabText: {
    color: colors.primary,
    fontWeight: '900',
  },

  tabContent: {
    marginTop: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },

 overviewContent: {
  gap: 12,
  paddingVertical: 4,
},

  sectionTitle: {
    fontSize: 15,
    color: colors.textPrimary,
    fontWeight: '900',
    marginTop: 10,
    marginBottom: 5,
  },

  loadingContainer: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
  },

  errorBox: {
    backgroundColor: colors.errorSurface,
    padding: 13,
    borderRadius: 10,
    marginTop: 12,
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

  apiList: {
    gap: 10,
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
    gap: 10,
    paddingVertical: 5,
  },

  apiLabel: {
    flex: 1,
    fontSize: 11,
    color: colors.textSecondary,
  },

  apiValue: {
    flex: 1,
    fontSize: 11,
    color: colors.textPrimary,
    fontWeight: '700',
    textAlign: 'right',
  },

  emptyScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.background,
  },

  emptyText: {
    color: colors.textSecondary,
    fontSize: 12,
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

overviewOwner: {
  fontSize: 13,
  color: colors.textPrimary,
  fontWeight: '500',
  marginBottom: 5,
},

overviewProperty: {
  gap: 7,
},

overviewPropertyNumber: {
  fontSize: 15,
  fontWeight: '900',
  color: colors.textPrimary,
},

overviewText: {
  fontSize: 13,
  color: colors.textPrimary,
  lineHeight: 21,
},

overviewSection: {
  marginTop: 8,
  gap: 8,
},

overviewHeading: {
  fontSize: 14,
  fontWeight: '900',
  color: colors.textPrimary,
},

overviewAmount: {
  fontSize: 15,
  fontWeight: '800',
  color: colors.textPrimary,
},

overviewOutstanding: {
  fontSize: 13,
  color: colors.errorText,
  marginTop: 5,
},

noOutstanding: {
  color: colors.textSecondary,
},
});

export default PropertyTaxDetailsScreen;
