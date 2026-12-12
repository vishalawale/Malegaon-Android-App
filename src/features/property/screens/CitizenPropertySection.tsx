import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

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
      setError('Invalid Citizen ID.');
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
        'Unable to load properties.',
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [citizenId]);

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
        'Error',
        'Invalid Property ID.',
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
          'Property details not found.',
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
          'Received property details for a different Property ID.',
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
        'Error',
        error?.response?.data?.message ||
        error?.response?.data?.title ||
        error?.message ||
        'Unable to load property details.',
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
        'this property',
      ),
    );

    if (!propertyId || propertyId <= 0) {
      Alert.alert(
        'Error',
        'Invalid Property ID.',
      );
      return;
    }

    Alert.alert(
      'Delete Property',
      `Are you sure you want to delete ${propertyNumber}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',

          onPress: async () => {
            try {
              setDeletingId(propertyId);

              await propertyApi.deleteProperty(
                propertyId,
              );

              Alert.alert(
                'Success',
                'Property deleted successfully.',
              );

              // RELOAD PROPERTY LIST

              await loadProperties(false);

            } catch (error: any) {
              console.error(
                'DELETE PROPERTY API ERROR:',
                error?.response?.data ?? error,
              );

              Alert.alert(
                'Error',
                error?.response?.data?.message ||
                error?.response?.data?.title ||
                error?.message ||
                'Unable to delete property.',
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
            color="#2563EB"
          />

          <Text style={styles.loadingText}>
            Loading Citizen Properties...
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
              title="मालमत्ता (Property)"
              subtitle="नागरिकाच्या मालमत्तेची माहिती"
            />
          </View>

          <Pressable
            style={styles.refreshButton}
            disabled={refreshing}
            onPress={handleRefresh}>
            {refreshing ? (
              <ActivityIndicator
                size="small"
                color="#2563EB"
              />
            ) : (
              <RefreshCw
                size={17}
                color="#2563EB"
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
            color="#FFFFFF"
          />

          <Text style={styles.addPropertyButtonText}>
            मालमत्ता जोडा (Add Property)
          </Text>

        </Pressable>

        {/* PROPERTY COUNT */}

        <View style={styles.countRow}>
          <Text style={styles.countLabel}>
            एकूण मालमत्ता (Total Properties)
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
                Retry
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
                color="#501900"
              />
            </View>

            <Text style={styles.emptyTitle}>
              कोणतीही मालमत्ता उपलब्ध नाही
            </Text>

            <Text style={styles.emptyMessage}>
              या नागरिकासाठी अद्याप मालमत्तेची नोंदणी
              केलेली नाही.
            </Text>

            <Text style={styles.emptyMessage}>
              नवीन मालमत्ता जोडण्यासाठी Add Property
              बटणावर क्लिक करा.
            </Text>

            <MnpButton
              title="Add Property"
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
                        color="#501900"
                      />
                    </View>

                    <View style={styles.propertyHeading}>
                      <Text
                        style={styles.propertyNumber}
                        numberOfLines={2}>
                        {String(propertyNumber)}
                      </Text>

                      <Text style={styles.propertyType}>
                        {String(propertyType)}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        isActive
                          ? styles.activeBadge
                          : styles.inactiveBadge,
                      ]}>
                      <Text
                        style={[
                          styles.statusText,
                          isActive
                            ? styles.activeText
                            : styles.inactiveText,
                        ]}>
                        {String(status)}
                      </Text>
                    </View>

                  </View>

                  <View style={styles.divider} />

                  {/* PROPERTY DETAILS */}

                  <View style={styles.infoGrid}>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        Property Type
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(propertyType)}
                      </Text>
                    </View>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        Area (Sq. Ft.)
                      </Text>

                      <Text style={styles.infoValue}>
                        {area !== null
                          ? `${Number(area).toLocaleString('en-IN')} Sq. Ft.`
                          : '-'}
                      </Text>
                    </View>

                    <View style={styles.addressItem}>
                      <Text style={styles.infoLabel}>
                        Property Address
                      </Text>

                      <Text style={styles.infoValue}>
                        {String(propertyAddress)}
                      </Text>
                    </View>

                    <View style={styles.infoItem}>
                      <Text style={styles.infoLabel}>
                        Plot Number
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
                        Zone Number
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
                        Construction Type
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
                          color="#2563EB"
                        />
                      ) : (
                        <Pencil
                          size={16}
                          color="#2563EB"
                        />
                      )}

                      <Text style={styles.editButtonText}>
                        Edit Property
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
                          color="#DC2626"
                        />
                      ) : (
                        <Trash2
                          size={16}
                          color="#DC2626"
                        />
                      )}

                      <Text style={styles.deleteButtonText}>
                        Delete Property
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
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#F3E7DB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  addPropertyButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1E3A8A',
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 12,
  },

  addPropertyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    marginBottom: 12,
  },

  countLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },

  countBadge: {
    minWidth: 28,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#F3E7DB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },

  countValue: {
    fontSize: 12,
    fontWeight: '900',
    color: '#501900',
  },

  centerContainer: {
    minHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 12,
    color: '#64748B',
  },

  errorBox: {
    backgroundColor: '#FEF2F2',
    padding: 13,
    borderRadius: 10,
    marginVertical: 10,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 12,
  },

  retryText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 8,
  },

  emptyContainer: {
    backgroundColor: '#FBF5EC',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 10,
    marginTop: 5,
  },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3E7DB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 14,
    color: '#501900',
    fontWeight: '800',
    textAlign: 'center',
  },

  emptyMessage: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },

  propertyList: {
    gap: 12,
  },

  propertyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5D8CA',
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
    backgroundColor: '#F3E7DB',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  propertyHeading: {
    flex: 1,
  },

  propertyNumber: {
    fontSize: 12,
    color: '#501900',
    fontWeight: '900',
  },

  propertyType: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
  },

  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  activeBadge: {
    backgroundColor: '#DCFCE7',
  },

  inactiveBadge: {
    backgroundColor: '#FEE2E2',
  },

  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },

  activeText: {
    color: '#15803D',
  },

  inactiveText: {
    color: '#B91C1C',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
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
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 5,
  },

  infoValue: {
    fontSize: 12,
    color: '#1E293B',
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
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
  },

  editButtonText: {
    color: '#2563EB',
    fontSize: 10,
    fontWeight: '800',
  },

  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
  },

  deleteButtonText: {
    color: '#DC2626',
    fontSize: 10,
    fontWeight: '800',
  },

  disabledButton: {
    opacity: 0.5,
  },

});