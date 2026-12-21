import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';
import {useTranslation} from 'react-i18next';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';

import {
  BadgeCheck,
  CircleAlert,
  Pencil,
  Trash2,
  RefreshCw,
  Building2,
  Plus,
} from 'lucide-react-native';

import {
  MnpCard,
  MnpSectionTitle,
  MnpButton,
} from '@shared/components';
import {colors, radius, spacing, typography} from '@shared/theme';
import {translateDisplayValue} from '@shared/localization/displayValue';

import {propertyApi} from
  '@features/property/services/propertyApi';

import {CreatePropertyScreen} from
  '@features/property/screens/CreatePropertyScreen';

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type Props = {
  citizen: any;
};

type PropertyRecord = Record<string, any>;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getField = (
  item: any,
  keys: string[],
  fallback: any = '-',
) => {
  if (!item || typeof item !== 'object') {
    return fallback;
  }

  const actualKey = Object.keys(item).find(key =>
    keys.some(
      expected =>
        key.toLowerCase() === expected.toLowerCase(),
    ),
  );

  const value = actualKey
    ? item[actualKey]
    : undefined;

  return (
    value !== undefined &&
    value !== null &&
    String(value).trim() !== ''
  )
    ? value
    : fallback;
};

// --------------------------------------------------
// EXTRACT API ARRAY
// --------------------------------------------------

const extractArray = (response: any): any[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const candidates = [
    response.data,
    response.items,
    response.result,
    response.results,
    response.records,
    response.properties,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    if (candidate && typeof candidate === 'object') {
      const nested = extractArray(candidate);

      if (nested.length > 0) {
        return nested;
      }
    }
  }

  return [];
};

// --------------------------------------------------
// EXTRACT SINGLE PROPERTY
// --------------------------------------------------

const extractProperty = (response: any): any => {
  let result = response;

  for (let index = 0; index < 5; index++) {
    if (!result || typeof result !== 'object') {
      break;
    }

    if (Array.isArray(result)) {
      return result[0] ?? null;
    }

    const nested =
      result.data ??
      result.result ??
      result.property ??
      result.item;

    if (
      nested &&
      typeof nested === 'object' &&
      nested !== result
    ) {
      result = nested;
      continue;
    }

    break;
  }

  return result;
};

// --------------------------------------------------
// CHECK DELETE STATUS
// --------------------------------------------------

const isDeletedProperty = (property: any) => {
  const deleted = getField(
    property,
    ['isDeleted'],
    false,
  );

  return (
    deleted === true ||
    String(deleted).toLowerCase() === 'true'
  );
};

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export const CitizenPropertySection = ({
  citizen,
}: Props) => {
  const {t, i18n} = useTranslation();

  // ------------------------------------------------
  // CITIZEN ID
  // ------------------------------------------------

  const citizenId = Number(
    getField(
      citizen,
      ['citizenId', 'id'],
      0,
    ),
  );

  // ------------------------------------------------
  // STATES
  // ------------------------------------------------

  const [properties, setProperties] =
    useState<PropertyRecord[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState('');

  const [showPropertyForm, setShowPropertyForm] =
    useState(false);

  const [selectedProperty, setSelectedProperty] =
    useState<PropertyRecord | null>(null);

  const [editingId, setEditingId] =
    useState<number | null>(null);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  // ------------------------------------------------
  // LOAD ALL CITIZEN PROPERTIES
  // ------------------------------------------------

  const loadProperties = useCallback(async (
    showLoader = true,
  ) => {
    if (!Number.isFinite(citizenId) || citizenId <= 0) {
      setProperties([]);
      setError(t('citizenProperty.errors.invalidCitizenId'));
      return;
    }

    try {
      if (showLoader) {
        setLoading(true);
      }

      setError('');

      const response =
        await propertyApi.getAllProperties();

      console.log(
        'PROPERTY API RESPONSE:',
        JSON.stringify(response, null, 2),
      );

      const propertyList = extractArray(response);

      console.log(
        'ALL PROPERTIES:',
        propertyList,
      );

      // FILTER SELECTED CITIZEN PROPERTIES

      const citizenProperties =
        propertyList.filter((property: any) => {

          const ownerCitizenId = Number(
            getField(
              property,
              ['ownerCitizenId'],
              0,
            ),
          );

          return (
            ownerCitizenId === citizenId &&
            !isDeletedProperty(property)
          );
        });

      console.log(
        'SELECTED CITIZEN PROPERTY LIST:',
        citizenProperties,
      );

      setProperties(citizenProperties);

    } catch (error: any) {
      console.error(
        'PROPERTY LIST API ERROR:',
        error?.response?.data ?? error,
      );

      setError(
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        t('citizenProperty.errors.loadProperties'),
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [citizenId, t]);

  // ------------------------------------------------
  // INITIAL LOAD
  // ------------------------------------------------

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  // ------------------------------------------------
  // PULL TO REFRESH
  // ------------------------------------------------

  const handleRefresh = () => {
    setRefreshing(true);
    loadProperties(false);
  };

  // ------------------------------------------------
  // ADD PROPERTY
  // ------------------------------------------------

  const handleAddProperty = () => {
    setSelectedProperty(null);
    setShowPropertyForm(true);
  };

  // ------------------------------------------------
  // EDIT PROPERTY
  // GET BY ID API
  // ------------------------------------------------

  const handleEditProperty = async (
    property: PropertyRecord,
  ) => {
    const propertyId = Number(
      getField(
        property,
        ['propertyId'],
        0,
      ),
    );

    if (!propertyId || propertyId <= 0) {
      Alert.alert(
        t('common.error'),
        t('citizenProperty.errors.invalidPropertyId'),
      );
      return;
    }

    try {
      setEditingId(propertyId);

      const response =
        await propertyApi.getPropertyById(propertyId);

      console.log(
        'PROPERTY DETAILS API RESPONSE:',
        JSON.stringify(response, null, 2),
      );

      const propertyDetails =
        extractProperty(response);

      if (
        !propertyDetails ||
        typeof propertyDetails !== 'object' ||
        Array.isArray(propertyDetails)
      ) {
        throw new Error(
          t('citizenProperty.errors.propertyDetailsNotFound'),
        );
      }

      const returnedId = Number(
        getField(
          propertyDetails,
          ['propertyId'],
          0,
        ),
      );

      if (
        returnedId > 0 &&
        returnedId !== propertyId
      ) {
        throw new Error(
          t('citizenProperty.errors.differentPropertyId'),
        );
      }

      setSelectedProperty(propertyDetails);
      setShowPropertyForm(true);

    } catch (error: any) {
      console.error(
        'GET PROPERTY BY ID ERROR:',
        error?.response?.data ?? error,
      );

      Alert.alert(
        t('common.error'),
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        t('citizenProperty.errors.loadPropertyDetails'),
      );

    } finally {
      setEditingId(null);
    }
  };

  // ------------------------------------------------
  // DELETE PROPERTY
  // DELETE API
  // ------------------------------------------------

  const handleDeleteProperty = (
    property: PropertyRecord,
  ) => {
    const propertyId = Number(
      getField(
        property,
        ['propertyId'],
        0,
      ),
    );

    const propertyNumber = String(
      getField(
        property,
        ['propertyNumber'],
        t('citizenProperty.labels.thisProperty'),
      ),
    );

    if (!propertyId || propertyId <= 0) {
      Alert.alert(
        t('common.error'),
        t('citizenProperty.errors.invalidPropertyId'),
      );
      return;
    }

    Alert.alert(
      t('citizenProperty.alerts.deleteTitle'),
      t('citizenProperty.alerts.deleteConfirm', {propertyNumber}),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.delete'),
          style: 'destructive',

          onPress: async () => {
            try {
              setDeletingId(propertyId);

              await propertyApi.deleteProperty(
                propertyId,
              );

              Alert.alert(
                t('common.success'),
                t('citizenProperty.alerts.deleteSuccess'),
              );

              // RELOAD PROPERTY LIST

              await loadProperties(false);

            } catch (error: any) {
              console.error(
                'DELETE PROPERTY API ERROR:',
                error?.response?.data ?? error,
              );

              Alert.alert(
                t('common.error'),
                error?.response?.data?.message ||
                error?.response?.data?.title ||
                error?.message ||
                t('citizenProperty.errors.deleteProperty'),
              );

            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
    );
  };

  // ------------------------------------------------
  // PROPERTY SAVED CALLBACK
  // ADD / UPDATE
  // ------------------------------------------------

  const handlePropertySaved = async () => {
    setShowPropertyForm(false);
    setSelectedProperty(null);

    await loadProperties(false);
  };

  // ------------------------------------------------
  // CANCEL PROPERTY FORM
  // ------------------------------------------------

  const handleCancelForm = () => {
    setShowPropertyForm(false);
    setSelectedProperty(null);
  };

  // ------------------------------------------------
  // PROPERTY FORM
  // ------------------------------------------------

  if (showPropertyForm) {
    return (
      <CreatePropertyScreen
        key={
          selectedProperty
            ? `edit-${getField(
                selectedProperty,
                ['propertyId'],
                '',
              )}`
            : 'new-property'
        }
        citizen={citizen}
        initialProperty={
          selectedProperty ?? undefined
        }
        embedded
        onSaved={handlePropertySaved}
        onCancel={handleCancelForm}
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
  // MAIN PROPERTY UI
  // ------------------------------------------------

  return (
    <View style={styles.container}>

      <MnpCard style={styles.mainCard}>

        {/* SECTION HEADER */}

        <View style={styles.sectionHeader}>
          <View style={styles.headerInfo}>
            <MnpSectionTitle
              title={t("citizenProperty.title")}
              subtitle={t("citizenProperty.subtitle")}
            />
          </View>

          <Pressable
            style={styles.refreshButton}
            disabled={refreshing}
            onPress={handleRefresh}>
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

        {/* ADD PROPERTY BUTTON */}

        <Pressable
          style={styles.addPropertyButton}
          onPress={handleAddProperty}>

          <Plus
            size={18}
            color={colors.onPrimary}
          />

          <Text style={styles.addPropertyButtonText}>
            {t('citizenProperty.addProperty')}
          </Text>

        </Pressable>

        {/* PROPERTY COUNT */}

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

        {/* ERROR */}

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {error}
            </Text>

            <Pressable
              onPress={() => loadProperties()}>
              <Text style={styles.retryText}>
                {t('common.retry')}
              </Text>
            </Pressable>
          </View>
        )}

        {/* EMPTY STATE */}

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

            <Text style={styles.emptyMessage}>
              {t('citizenProperty.empty.addHint')}
            </Text>

            <MnpButton
              title={t("citizenProperty.addProperty")}
              variant="primary"
              onPress={handleAddProperty}
            />

          </View>
        )}

        {/* PROPERTY LIST */}

        {properties.length > 0 && (
          <View style={styles.propertyList}>

            {properties.map((property, index) => {

              const propertyId = Number(
                getField(
                  property,
                  ['propertyId'],
                  index,
                ),
              );

              const propertyNumber = getField(
                property,
                ['propertyNumber'],
                '-',
              );

              const propertyType = getField(
                property,
                ['propertyType'],
                '-',
              );

              const propertyAddress = getField(
                property,
                ['propertyAddress'],
                '-',
              );

              const area = getField(
                property,
                ['areaSqFt'],
                null,
              );

              const status = getField(
                property,
                ['propertyStatus'],
                String(
                  getField(
                    property,
                    ['isActive'],
                    true,
                  ),
                ).toLowerCase() === 'false'
                  ? 'Inactive'
                  : 'Active',
              );

              const isActive =
                String(status).toLowerCase() === 'active';

              const isEditingThis =
                editingId === propertyId;

              const isDeletingThis =
                deletingId === propertyId;

              return (
                <View
                  key={String(propertyId)}
                  style={styles.propertyCard}>

                  {/* PROPERTY HEADER */}

                  <View style={styles.propertyHeader}>

                    <View style={styles.propertyIcon}>
                      <Building2
                        size={21}
                        color={colors.primary}
                      />
                    </View>

                    <View style={styles.propertyHeading}>
                      <Text
                        style={styles.propertyNumber}
                        numberOfLines={2}>
                        {String(propertyNumber)}
                      </Text>

                      <Text style={styles.propertyType}>
                        {translateDisplayValue(propertyType, t)}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        isActive
                          ? styles.activeBadge
                          : styles.inactiveBadge,
                      ]}>
                      {isActive ? (
                        <BadgeCheck size={14} color={colors.successText} />
                      ) : (
                        <CircleAlert size={14} color={colors.errorText} />
                      )}
                      <Text
                        style={[
                          styles.statusText,
                          isActive
                            ? styles.activeText
                            : styles.inactiveText,
                        ]}>
                        {translateDisplayValue(status, t)}
                      </Text>
                    </View>

                  </View>

                  <View style={styles.divider} />

                  {/* PROPERTY DETAILS */}

                  <View style={styles.infoGrid}>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.propertyType')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {translateDisplayValue(propertyType, t)}
                      </Text>
                    </View>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.area')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {area !== null
                          ? `${Number(area).toLocaleString(i18n.language === 'mr' ? 'mr-IN' : 'en-IN')} ${t('citizenProperty.fields.areaUnit')}`
                          : '-'}
                      </Text>
                    </View>

                    <View style={styles.addressItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.propertyAddress')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(propertyAddress)}
                      </Text>
                    </View>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.plotNumber')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(
                          getField(
                            property,
                            ['plotNumber'],
                            '-',
                          ),
                        )}
                      </Text>
                    </View>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.zoneNumber')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(
                          getField(
                            property,
                            ['zoneNumber'],
                            '-',
                          ),
                        )}
                      </Text>
                    </View>

                    <View style={styles.addressItem}>
                      <Text style={styles.infoLabel}>
                        {t('citizenProperty.fields.constructionType')}
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(
                          getField(
                            property,
                            ['constructionType'],
                            '-',
                          ),
                        )}
                      </Text>
                    </View>

                  </View>

                  <View style={styles.divider} />

                  {/* EDIT / DELETE ACTIONS */}

                  <View style={styles.actionRow}>

                    <Pressable
                      style={[
                        styles.editButton,
                        (isEditingThis || isDeletingThis) &&
                          styles.disabledButton,
                      ]}
                      disabled={
                        isEditingThis || isDeletingThis
                      }
                      onPress={() =>
                        handleEditProperty(property)
                      }>

                      {isEditingThis ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.primary}
                        />
                      ) : (
                        <Pencil
                          size={16}
                          color={colors.primary}
                        />
                      )}

                      <Text style={styles.editButtonText}>
{t('citizenProperty.actions.edit')}
                      </Text>

                    </Pressable>

                    <Pressable
                      style={[
                        styles.deleteButton,
                        (isEditingThis || isDeletingThis) &&
                          styles.disabledButton,
                      ]}
                      disabled={
                        isEditingThis || isDeletingThis
                      }
                      onPress={() =>
                        handleDeleteProperty(property)
                      }>

                      {isDeletingThis ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.error}
                        />
                      ) : (
                        <Trash2
                          size={16}
                          color={colors.error}
                        />
                      )}

                      <Text style={styles.deleteButtonText}>
{t('citizenProperty.actions.delete')}
                      </Text>

                    </Pressable>

                  </View>

                </View>
              );
            })}

          </View>
        )}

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

  propertyList: {
    gap: 12,
  },

  propertyCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    padding: 13,
  },

  propertyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  propertyIcon: {
    width: 39,
    height: 39,
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  propertyHeading: {
    flex: 1,
  },

  propertyNumber: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '900',
  },

  propertyType: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: 4,
  },

  statusBadge: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  activeBadge: {
    backgroundColor: colors.successSurface,
  },

  inactiveBadge: {
    backgroundColor: colors.errorSurface,
  },

  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '800',
  },

  activeText: {
    color: colors.successText,
  },

  inactiveText: {
    color: colors.errorText,
  },

  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 12,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  infoItem: {
    width: '46%',
  },

  addressItem: {
    width: '100%',
  },

  infoLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 5,
  },

  infoValue: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '700',
    lineHeight: 18,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 9,
  },

  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primarySurface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
  },

  editButtonText: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: '800',
  },

  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.errorSurface,
    borderColor: colors.errorBorder,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
  },

  deleteButtonText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5,
  },

});
