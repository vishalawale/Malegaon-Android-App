
import React, {useCallback, useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';

import {
  RefreshCw,
  Plus,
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

import {propertyTaxCollectionApi} from
  '@features/property/services/propertyTaxCollectionApi';

import {CreatePropertyScreen} from
  '@features/property/screens/CreatePropertyScreen';

type Props = {
  citizen: any;
};

type PropertyRecord = Record<string, any>;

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
        const value = Number(
          String(rawValue).replace(/[₹,\s]/g, ''),
        );

        if (Number.isFinite(value)) {
          return value;
        }
      }
    }
  }

  for (const value of Object.values(source)) {
    if (value && typeof value === 'object') {
      const result = findNestedValue(
        value,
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

  for (const value of Object.values(source)) {
    if (value && typeof value === 'object') {
      const result = findNestedArray(value, keys, depth + 1);

      if (result !== null) {
        return result;
      }
    }
  }

  return null;
};

const getApprovedAnnualTax = (response: any): number | null => {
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

  const approved = configurations.filter(item => {
    const applicable = getField(item, ['isApplicable'], false);
    const status = getField(item, ['approvalStatus'], '');

    return (
      (applicable === true ||
        String(applicable).toLowerCase() === 'true') &&
      String(status).toLowerCase() === 'approved'
    );
  });

  if (approved.length === 0) {
    return null;
  }

  return approved.reduce((total, item) => {
    return total + (
      findNestedValue(item, ['annualAmount']) ?? 0
    );
  }, 0);
};

const formatCurrency = (
  value: number | null,
  language: string,
) => {
  if (value === null || value === undefined) {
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

export const CitizenPropertySection = ({citizen}: Props) => {
  const {t, i18n} = useTranslation();
  const navigation = useNavigation<any>();

  const citizenId = Number(
    getField(citizen, ['citizenId', 'id'], 0),
  );

  const [properties, setProperties] =
    useState<PropertyRecord[]>([]);

  const [propertyTaxConfigurations, setPropertyTaxConfigurations] =
    useState<Record<string, any>>({});

  const [propertyTaxCollectionSummaries, setPropertyTaxCollectionSummaries] =
    useState<Record<string, any>>({});

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [showPropertyForm, setShowPropertyForm] = useState(false);

  const loadProperties = useCallback(
    async (showLoader = true) => {
      if (!Number.isFinite(citizenId) || citizenId <= 0) {
        setProperties([]);
        setError('Citizen ID is missing.');
        setLoading(false);
        setRefreshing(false);
        return;
      }

      try {
        if (showLoader) {
          setLoading(true);
        }

        setError('');

        const [propertyResponse, ownershipResponse] =
          await Promise.all([
            propertyApi.getAllProperties(),
            propertyApi.getAllPropertyOwnershipHistory(),
          ]);

        const propertyList = extractArray(propertyResponse);
        const ownershipList = extractArray(ownershipResponse);

        const citizenOwnershipRecords = ownershipList.filter(
          (history: any) => {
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
              String(isActive).toLowerCase() !== 'false' &&
              String(isDeleted).toLowerCase() !== 'true'
            );
          },
        );

        const citizenPropertyIds = [
          ...new Set(
            citizenOwnershipRecords
              .map(history =>
                Number(getField(history, ['propertyId'], 0)),
              )
              .filter(id => Number.isFinite(id) && id > 0),
          ),
        ];

        const validProperties = propertyList.filter(
          (property: any) => {
            if (!property || isDeletedProperty(property)) {
              return false;
            }

            const propertyId = Number(
              getField(property, ['propertyId', 'id'], 0),
            );

            return citizenPropertyIds.includes(propertyId);
          },
        );

        setProperties(validProperties);

        if (validProperties.length === 0) {
          setError('No property is linked to this citizen.');
          setPropertyTaxConfigurations({});
          setPropertyTaxCollectionSummaries({});
          return;
        }

        // Load tax configuration for each property.
        const configurationResults = await Promise.all(
          validProperties.map(async property => {
            const propertyId = Number(
              getField(property, ['propertyId', 'id'], 0),
            );

            try {
              const configuration =
                await propertyCitizenTaxApi.getPropertyTaxConfiguration(
                  propertyId,
                );

              return {
                id: String(propertyId),
                data: configuration,
              };
            } catch (apiError) {
              console.log(
                'PROPERTY TAX CONFIGURATION ERROR:',
                propertyId,
                apiError,
              );

              return {
                id: String(propertyId),
                data: null,
              };
            }
          }),
        );

        const configurationMap: Record<string, any> = {};

        configurationResults.forEach(item => {
          configurationMap[item.id] = item.data;
        });

        setPropertyTaxConfigurations(configurationMap);

        // Load collection summary for each property.
        const collectionResults = await Promise.all(
          validProperties.map(async property => {
            const propertyId = Number(
              getField(property, ['propertyId', 'id'], 0),
            );

            try {
              const summary =
                await propertyTaxCollectionApi.getPropertyCollectionSummary(
                  propertyId,
                );

              return {
                id: String(propertyId),
                data: summary,
              };
            } catch (apiError: any) {
              console.log(
                'PROPERTY COLLECTION SUMMARY ERROR:',
                propertyId,
                apiError?.response?.data ?? apiError,
              );

              return {
                id: String(propertyId),
                data: null,
              };
            }
          }),
        );

        const collectionMap: Record<string, any> = {};

        collectionResults.forEach(item => {
          collectionMap[item.id] = item.data;
        });

        setPropertyTaxCollectionSummaries(collectionMap);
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

  const handleReviewTax = (property: PropertyRecord) => {
    navigation.navigate('PropertyTaxDetails', {
      property,
      citizen,
    });
  };

  const handlePropertySaved = async () => {
    setShowPropertyForm(false);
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
            String(
              getField(property, ['isActive'], true),
            ).toLowerCase() === 'false'
              ? 'Inactive'
              : 'Active',
          );

          const configuration =
            propertyTaxConfigurations[idString];

          const collectionSummary =
            propertyTaxCollectionSummaries[idString];

          const annualTax =
            getApprovedAnnualTax(configuration);

          const netCollection =
            findNestedValue(
              collectionSummary,
              ['genuineConfirmedNetAllocations'],
            );

          const outstanding =
            findNestedValue(
              collectionSummary,
              [
                'authoritativeOutstanding',
                'currentOutstanding',
              ],
            );

          return (
            <View
              key={`${idString}-${index}`}
              style={styles.propertyCard}
            >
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

              <View style={styles.summaryRow}>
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
              </View>

              <Pressable
                style={styles.reviewTaxButton}
                onPress={() => handleReviewTax(property)}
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
          );
        })}
      </MnpCard>
    </View>
  );
};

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

  propertyHeading: {
    width: '100%',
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

  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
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
    fontSize: 14,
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
    marginTop: 14,
  },

  reviewTaxText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
});

export default CitizenPropertySection;
