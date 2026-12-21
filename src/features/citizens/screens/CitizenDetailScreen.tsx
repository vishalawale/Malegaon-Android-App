import React, {useEffect, useMemo, useState, useCallback} from 'react';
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
  Clock3,
  Pencil,
  Trash2,
  UserPlus,
} from 'lucide-react-native';

import {
  useRoute,
  useNavigation,
  RouteProp,
} from '@react-navigation/native';

import {RootStackParamList} from '@app/navigation/types';
import {translateDisplayValue} from '@shared/localization/displayValue';
import {colors, controlSize, radius, spacing, typography} from '@shared/theme';

import {
  ScreenContainer,
  MnpAppHeader,
  MnpCard,
  MnpSectionTitle,
  MnpAvatar,
} from '@shared/components';

import {MnpButton} from '@shared/components/MnpButton';

import {AddWaterConsumerScreen} from
  '@features/water/screens/AddWaterConsumerScreen';

import {AddWaterConnectionScreen} from
  '@features/water/screens/AddWaterConnectionScreen';

import {waterConsumerApi} from
  '@features/water/services/waterConsumerApi';

import {waterConnectionApi} from
  '@features/water/services/waterConnectionApi';

import {citizenApi} from '../service/citizenApi';
import {CitizenPropertySection} from
  '@features/property/screens/CitizenPropertySection';



// --------------------------------------------------
// TYPES
// --------------------------------------------------

type CitizenDetailRouteProp = RouteProp<
  RootStackParamList,
  'CitizenDetail'
>;

type DetailTab =
  | 'overview'
  | 'property'
  | 'water'
  | 'electricity';

type TabItem = {
  key: DetailTab;
  labelKey: string;
};

type ApiRecord = Record<string, any>;

const TABS: TabItem[] = [
  {key: 'overview', labelKey: 'citizenDetail.tabs.overview'},
  {key: 'property', labelKey: 'citizenDetail.tabs.property'},
  {key: 'water', labelKey: 'citizenDetail.tabs.water'},
  {key: 'electricity', labelKey: 'citizenDetail.tabs.electricity'},
];

// --------------------------------------------------
// COMMON HELPERS
// --------------------------------------------------

const getValue = (
  source: any,
  keys: string[],
  fallback: any = '-',
) => {
  if (!source || typeof source !== 'object') {
    return fallback;
  }

  for (const key of keys) {
    const actualKey = Object.keys(source).find(
      item => item.toLowerCase() === key.toLowerCase(),
    );

    const value = actualKey
      ? source[actualKey]
      : undefined;

    if (
      value !== null &&
      value !== undefined &&
      String(value).trim() !== ''
    ) {
      return value;
    }
  }

  return fallback;
};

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
    response.data?.items,
    response.data?.results,
    response.data?.records,
    response.data?.data,
    response.result?.items,
  ];

  return candidates.find(Array.isArray) ?? [];
};

const getNumericId = (value: any): number | null => {
  if (
    value === null ||
    value === undefined ||
    value === ''
  ) {
    return null;
  }

  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : null;
};

const getConsumerId = (
  consumer: any,
): number | null => {
  return getNumericId(
    getValue(
      consumer,
      [
        'waterConsumerId',
        'WaterConsumerId',
        'consumerId',
        'ConsumerId',
        'id',
        'Id',
      ],
      null,
    ),
  );
};

const getConsumerCitizenId = (
  consumer: any,
): number | null => {
  return getNumericId(
    getValue(
      consumer,
      ['citizenId', 'CitizenId', 'citizenID'],
      null,
    ),
  );
};

// --------------------------------------------------
// SCREEN
// --------------------------------------------------

export const CitizenDetailScreen = () => {
  const {t} = useTranslation();
  const route = useRoute<CitizenDetailRouteProp>();
  const navigation = useNavigation<any>();

  const citizen = route.params?.citizen as any;

  // =====================================
  // EDIT CITIZEN
  // =====================================

  const handleEditCitizen = () => {
    navigation.navigate('AddCitizenScreen', {
      mode: 'edit',
      citizen: citizen,
    });
  };

  // =====================================
  // DELETE CITIZEN
  // =====================================

  const handleDeleteCitizen = () => {
    const selectedCitizenId = getNumericId(
      getValue(
        citizen,
        [
          'citizenId',
          'CitizenId',
          'citizenID',
          'id',
          'Id',
        ],
        null,
      ),
    );

    if (!selectedCitizenId) {
      Alert.alert(t('common.error'), t('citizenDetail.alerts.citizenIdNotFound'));
      return;
    }

    Alert.alert(
      t('citizenDetail.alerts.deleteTitle'),
      t('citizenDetail.alerts.deleteConfirm'),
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
              await citizenApi.deleteCitizen(selectedCitizenId);

              Alert.alert(
                t('common.success'),
                t('citizenDetail.alerts.deleteSuccess'),
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ],
              );
            } catch (error: any) {
              console.log(
                'Delete Citizen Error:',
                error?.response?.data ?? error,
              );

              Alert.alert(
                t('common.error'),
                error?.response?.data?.message ||
                  t('citizenDetail.alerts.deleteFailed'),
              );
            }
          },
        },
      ],
    );
  };

  const [activeTab, setActiveTab] =
    useState<DetailTab>('overview');

  const [address, setAddress] = useState('-');

  const [addressLoading, setAddressLoading] =
    useState(false);

  // Water Services state
  const [waterConsumer, setWaterConsumer] =
    useState<ApiRecord | null>(null);

  const [waterConnections, setWaterConnections] =
    useState<ApiRecord[]>([]);

  const [waterLoading, setWaterLoading] =
    useState(false);

  const [connectionLoading, setConnectionLoading] =
    useState(false);

  const [showAddWaterConsumer, setShowAddWaterConsumer] =
    useState(false);

  const [showAddWaterConnection, setShowAddWaterConnection] =
    useState(false);

  // ------------------------------------------------
  // CITIZEN DETAILS
  // ------------------------------------------------

  const name = getValue(citizen, [
    'name',
    'Name',
    'fullName',
    'FullName',
  ]);

  const marathiName = getValue(citizen, [
    'marathiName',
    'MarathiName',
    'nameInMarathi',
    'NameInMarathi',
    'fullNameMarathi',
    'FullNameMarathi',
    'fullNameInMarathi',
    'FullNameInMarathi',
    'nameMr',
    'NameMr',
  ]);

  const mobile = getValue(citizen, [
    'mobile',
    'Mobile',
    'mobileNumber',
    'MobileNumber',
    'phoneNumber',
  ]);

  const email = getValue(citizen, [
    'email',
    'Email',
    'emailAddress',
  ]);

  const citizenId = getValue(citizen, [
    'citizenId',
    'CitizenId',
    'citizenID',
    'id',
    'Id',
  ]);

  const wardId = getValue(citizen, [
    'wardId',
    'WardId',
  ]);

  const accountStatus = getValue(citizen, [
    'accountStatus',
    'AccountStatus',
    'status',
    'Status',
  ]);
  const isAccountActive = ['active', 'verified'].includes(
    String(accountStatus).toLowerCase(),
  );

  const isDeleted = getValue(
    citizen,
    ['isDeleted', 'IsDeleted'],
    null,
  );

  const recordStatus = (() => {
    if (isDeleted === null) {
      return getValue(citizen, [
        'recordStatus',
        'RecordStatus',
      ]);
    }

    if (
      isDeleted === true ||
      String(isDeleted).toLowerCase() === 'true'
    ) {
      return 'Deleted';
    }

    return 'Available';
  })();

  const languageValue = getValue(
    citizen,
    [
      'preferredLanguage',
      'PreferredLanguage',
      'language',
      'Language',
    ],
    '',
  );

  const preferredLanguage = (() => {
    const language = String(languageValue)
      .trim()
      .toLowerCase();

    if (['en', 'english'].includes(language)) {
      return 'English (इंग्रजी)';
    }

    if (['mr', 'marathi'].includes(language)) {
      return 'Marathi (मराठी)';
    }

    return languageValue || '-';
  })();

  const photoValue = getValue(
    citizen,
    ['profilePhotoUrl', 'profilePhoto', 'ProfilePhoto'],
    null,
  );

  const profilePhoto =
    typeof photoValue === 'string'
      ? photoValue
      : photoValue?.uri ?? photoValue?.url ?? null;

  const citizenAddressId = getValue(
    citizen,
    ['addressId', 'AddressId', 'addressID', 'AddressID'],
    null,
  );

  // ------------------------------------------------
  // FETCH CITIZEN ADDRESS
  // ------------------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchAddress = async () => {
      if (
        citizenAddressId === null ||
        citizenAddressId === undefined ||
        citizenAddressId === ''
      ) {
        setAddress('-');
        setAddressLoading(false);
        return;
      }

      try {
        setAddressLoading(true);

        const response: any =
          await citizenApi.getAddresses();

        const addressList = extractArray(response);

        const matchedAddress = addressList.find(
          (item: any) => {
            const currentAddressId = getValue(
              item,
              ['addressId', 'AddressId', 'id', 'Id'],
              null,
            );

            return (
              currentAddressId !== null &&
              String(currentAddressId) ===
                String(citizenAddressId)
            );
          },
        );

        if (!isMounted) {
          return;
        }

        if (matchedAddress) {
          const line1 = getValue(
            matchedAddress,
            ['addressLine1', 'AddressLine1'],
            '',
          );

          const line2 = getValue(
            matchedAddress,
            ['addressLine2', 'AddressLine2'],
            '',
          );

          const fullAddress = [line1, line2]
            .filter(
              (part: any) =>
                part !== null &&
                part !== undefined &&
                String(part).trim() !== '' &&
                String(part) !== '-',
            )
            .join(', ');

          setAddress(fullAddress || '-');
        } else {
          setAddress('-');
        }
      } catch (error: any) {
        console.log(
          'Citizen address fetch error:',
          error?.response?.data ?? error,
        );

        if (isMounted) {
          setAddress('-');
        }
      } finally {
        if (isMounted) {
          setAddressLoading(false);
        }
      }
    };

    fetchAddress();

    return () => {
      isMounted = false;
    };
  }, [citizenAddressId]);

  // ------------------------------------------------
  // FETCH WATER CONSUMER AND CONNECTIONS
  // ------------------------------------------------

  const loadWaterConsumer = useCallback(async () => {
    const selectedCitizenId =
      getNumericId(citizenId);

    if (!selectedCitizenId) {
      setWaterConsumer(null);
      setWaterConnections([]);
      setWaterLoading(false);
      return;
    }

    try {
      setWaterLoading(true);

      const consumerResponse =
        await waterConsumerApi.getAll();

      console.log(
        'WATER CONSUMER RESPONSE:',
        JSON.stringify(consumerResponse, null, 2),
      );

      const consumerList =
        extractArray(consumerResponse);

      const matchedConsumer = consumerList.find(
        (item: any) =>
          getConsumerCitizenId(item) ===
          selectedCitizenId,
      );

      console.log(
        'MATCHED WATER CONSUMER:',
        matchedConsumer,
      );

      setWaterConsumer(matchedConsumer ?? null);
      setWaterConnections([]);

      if (!matchedConsumer) {
        setShowAddWaterConnection(false);
        return;
      }

      const selectedConsumerId =
        getConsumerId(matchedConsumer);

      if (!selectedConsumerId) {
        console.log(
          'Water Consumer ID not found:',
          matchedConsumer,
        );
        return;
      }

      setConnectionLoading(true);

      const connectionResponse =
        await waterConnectionApi.getAll();

      console.log(
        'WATER CONNECTION RESPONSE:',
        JSON.stringify(connectionResponse, null, 2),
      );

      const connectionList =
        extractArray(connectionResponse);

      const matchedConnections =
        connectionList.filter((item: any) => {
          const connectionConsumerId =
            getNumericId(
              getValue(
                item,
                [
                  'waterConsumerId',
                  'WaterConsumerId',
                  'consumerId',
                  'ConsumerId',
                ],
                null,
              ),
            );

          return (
            connectionConsumerId ===
            selectedConsumerId
          );
        });

      console.log(
        'MATCHED WATER CONNECTIONS:',
        matchedConnections,
      );

      setWaterConnections(matchedConnections);
    } catch (error: any) {
      console.log(
        'WATER SERVICES FETCH ERROR:',
        error?.response?.data ?? error,
      );

      Alert.alert(
        t('common.error'),
        t('citizenDetail.alerts.waterLoadFailed'),
      );

      setWaterConnections([]);
    } finally {
      setWaterLoading(false);
      setConnectionLoading(false);
    }
  }, [citizenId, t]);

  useEffect(() => {
    if (activeTab === 'water') {
      loadWaterConsumer();
    }
  }, [activeTab, loadWaterConsumer]);

  // ------------------------------------------------
  // WATER CONSUMER CREATED CALLBACK
  // ------------------------------------------------

  const handleConsumerCreated = async (
    consumer: any,
  ) => {
    console.log(
      'NEW WATER CONSUMER CREATED:',
      consumer,
    );

    setShowAddWaterConsumer(false);
    setShowAddWaterConnection(false);

    // Fetch saved consumer from API to get its actual ID.
    await loadWaterConsumer();
  };

  // ------------------------------------------------
  // WATER CONNECTION CREATED CALLBACK
  // ------------------------------------------------

  const handleConnectionCreated = async () => {
    setShowAddWaterConnection(false);

    await loadWaterConsumer();
  };

  // ------------------------------------------------
  // INITIALS
  // ------------------------------------------------

  const initials = useMemo(() => {
    const words = String(name)
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return words.length > 1
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : String(name).charAt(0).toUpperCase();
  }, [name]);

  // ------------------------------------------------
  // WATER CONSUMER CARD + CONNECTION CARDS
  // ------------------------------------------------

  const renderWaterConsumerCard = () => {
    if (!waterConsumer) {
      return null;
    }

    const consumerNumber = getValue(
      waterConsumer,
      ['consumerNumber', 'ConsumerNumber'],
    );

    const consumerStatus = getValue(
      waterConsumer,
      ['accountStatus', 'AccountStatus'],
    );

    return (
      <MnpCard>
        <MnpSectionTitle
          title={t("citizenDetail.water.consumerDetails")}
          subtitle={t("citizenDetail.water.consumerDetailsMr")}
        />

        <View style={styles.consumerHeader}>
          <View style={styles.consumerIcon}>
            <Text style={styles.consumerIconText}>
              WC
            </Text>
          </View>

          <View style={styles.consumerHeaderDetails}>
            <Text style={styles.consumerNumber}>
              {String(consumerNumber)}
            </Text>

            <Text style={styles.consumerAccountStatus}>
              {t('citizenDetail.fields.accountStatus')}: {translateDisplayValue(consumerStatus, t)}
            </Text>
          </View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              {translateDisplayValue(consumerStatus, t)}
            </Text>
          </View>
        </View>

        <View style={styles.consumerDivider} />

        <Text style={styles.connectionCount}>
          {t('citizenDetail.water.connectionsCount', {count: waterConnections.length})}
        </Text>

        {connectionLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="small"
              color={colors.primary}
            />
            <Text style={styles.loadingText}>
              {t('citizenDetail.water.loadingConnections')}
            </Text>
          </View>
        ) : (
          waterConnections.map((connection, index) => {
            const connectionId = getValue(
              connection,
              [
                'waterConnectionId',
                'WaterConnectionId',
                'id',
                'Id',
              ],
              index,
            );

            const connectionNumber = getValue(
              connection,
              [
                'connectionNumber',
                'ConnectionNumber',
              ],
            );

            const connectionAddress = getValue(
              connection,
              [
                'connectionAddress',
                'ConnectionAddress',
              ],
            );

            const connectionType = getValue(
              connection,
              [
                'connectionType',
                'ConnectionType',
              ],
            );

            const meterNumber = getValue(
              connection,
              [
                'meterNumber',
                'MeterNumber',
              ],
            );

            const connectionStatus = getValue(
              connection,
              [
                'connectionStatus',
                'ConnectionStatus',
              ],
            );

            return (
              <View
                key={String(connectionId)}
                style={styles.connectionCard}>

                <Text style={styles.connectionNumber}>
                  {String(connectionNumber)}
                </Text>

                <InfoItem
                  label={t("citizenDetail.water.connectionAddress")}
                  value={connectionAddress}
                />

                <InfoItem
                  label={t("citizenDetail.water.connectionType")}
                  value={connectionType}
                />

                <InfoItem
                  label={t("citizenDetail.water.meterNumber")}
                  value={meterNumber}
                />

                <InfoItem
                  label={t("citizenDetail.water.connectionStatus")}
                  value={translateDisplayValue(connectionStatus, t)}
                />
              </View>
            );
          })
        )}

        <View style={styles.connectionButton}>
          <MnpButton
            title={t("citizenDetail.water.addConnection")}
            variant="primary"
            onPress={() => {
              setShowAddWaterConnection(true);
            }}
          />
        </View>
      </MnpCard>
    );
  };

  // ------------------------------------------------
  // WATER SERVICES TAB
  // ------------------------------------------------

  const renderWaterServices = () => {
    if (waterLoading) {
      return (
        <MnpCard>
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />

            <Text style={styles.loadingText}>
              {t('citizenDetail.water.loadingServices')}
            </Text>
          </View>
        </MnpCard>
      );
    }

    // Consumer already exists.
    if (waterConsumer) {
      if (showAddWaterConnection) {
        return (
          <AddWaterConnectionScreen
            consumer={waterConsumer as any}
            embedded
            onCancel={() => {
              setShowAddWaterConnection(false);
            }}
            onCreated={handleConnectionCreated}
          />
        );
      }

      return renderWaterConsumerCard();
    }

    // Consumer does not exist.
    if (showAddWaterConsumer) {
      return (
        <AddWaterConsumerScreen
          citizen={citizen}
          embedded
          onConsumerCreated={handleConsumerCreated}
          onCancel={() => {
            setShowAddWaterConsumer(false);
          }}
        />
      );
    }

    return (
      <MnpCard>
        <MnpSectionTitle
          title={t("citizenDetail.tabs.water")}
          subtitle={t("citizenDetail.water.servicesMr")}
        />

        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>
            {t('citizenDetail.water.consumerNotFound')}
          </Text>

          <Text style={styles.emptyStateMessage}>
            {t('citizenDetail.water.consumerNotRegistered')}
          </Text>

          <View style={styles.connectionButton}>
            <MnpButton
              title={t("citizenDetail.water.addConsumer")}
              variant="primary"
              onPress={() => {
                setShowAddWaterConsumer(true);
              }}
            />
          </View>
        </View>
      </MnpCard>
    );
  };

  // ------------------------------------------------
  // TAB CONTENT
  // ------------------------------------------------

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <>
            <MnpCard>
              <MnpSectionTitle
                title={t("citizenDetail.sections.personalInformation")}
                subtitle={t("citizenDetail.sections.personalInformationMr")}
              />

              <View style={styles.infoGrid}>
                <InfoItem
                  label={t("citizenDetail.fields.fullNameMarathi")}
                  value={marathiName}
                />

                <InfoItem
                  label={t("citizenDetail.fields.fullNameEnglish")}
                  value={name}
                />

                <InfoItem
                  label={t("citizenDetail.fields.citizenId")}
                  value={citizenId}
                />

                <InfoItem
                  label={t("citizenDetail.fields.mobileNumber")}
                  value={mobile}
                />

                <InfoItem
                  label={t("citizenDetail.fields.emailAddress")}
                  value={email}
                />

                <InfoItem
                  label={t("citizenDetail.fields.accountStatus")}
                  value={translateDisplayValue(accountStatus, t)}
                />

                <InfoItem
                  label={t("citizenDetail.fields.recordStatus")}
                  value={translateDisplayValue(recordStatus, t)}
                />

                <InfoItem
                  label={t("citizenDetail.fields.preferredLanguage")}
                  value={preferredLanguage === 'mr' || preferredLanguage === 'Marathi'
                    ? t('profile.marathi')
                    : preferredLanguage === 'en' || preferredLanguage === 'English'
                      ? t('profile.english')
                      : preferredLanguage}
                />
              </View>
            </MnpCard>

            <MnpCard>
              <MnpSectionTitle
                title={t("citizenDetail.sections.addressInformation")}
                subtitle={t("citizenDetail.sections.addressInformationMr")}
              />

              {addressLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                  />

                  <Text style={styles.loadingText}>
                    {t('citizenDetail.address.loading')}
                  </Text>
                </View>
              ) : (
                <DetailRow
                  label={t("citizenDetail.fields.address")}
                  value={address}
                  multiline
                />
              )}

              <DetailRow
                label={t("citizenDetail.fields.wardId")}
                value={wardId}
                isLast
              />
            </MnpCard>
          </>
        );

     case 'property':
  return (
    <CitizenPropertySection
      citizen={citizen}
    />
  );

      case 'water':
        return renderWaterServices();

      case 'electricity':
        return (
          <ServiceEmptyState
            title={t("citizenDetail.sections.electricityInformation")}
            subtitle={t("citizenDetail.sections.electricityInformationMr")}
            message={t('citizenDetail.empty.electricityUnavailable')}
          />
        );

      default:
        return null;
    }
  };

  // ------------------------------------------------
  // MAIN UI
  // ------------------------------------------------

  return (
    <ScreenContainer>
      <MnpAppHeader
        title={t("citizenDetail.header.title")}
        subtitle={t("citizenDetail.header.subtitle")}
        showBackButton
        onBackPress={() => navigation.goBack()}
        rightIcon={
          <UserPlus
            size={23}
            color={colors.onPrimary}
          />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        <View style={styles.content}>
          <MnpCard style={styles.profileCard}>
            <View style={styles.profileContent}>
              <MnpAvatar
                uri={profilePhoto}
                initials={initials || 'C'}
                size={88}
              />

              <View style={styles.profileDetails}>
                <Text style={styles.name}>
                  {String(name)}
                </Text>

                <View style={styles.accountStatusRow}>
                  {isAccountActive ? (
                    <BadgeCheck size={16} color={colors.successText} />
                  ) : (
                    <Clock3 size={16} color={colors.warning} />
                  )}
                  <Text
                    style={[
                      styles.accountStatus,
                      isAccountActive
                        ? styles.accountActive
                        : styles.accountPending,
                    ]}>
                    {String(accountStatus).toLowerCase() === 'active' ? t('citizenDetail.status.active') : String(accountStatus).toLowerCase() === 'verified' ? t('citizenDetail.status.verified') : String(accountStatus)}
                  </Text>
                </View>

                <Text style={styles.profileCitizenId}>
                  {t('citizenDetail.fields.citizenId')}: #{String(citizenId)}
                </Text>

                <Text style={styles.profileContact}>
                  {String(mobile)} · {String(email)}
                </Text>
              </View>
            </View>

            {/* EDIT AND DELETE ACTIONS */}

            <View style={styles.citizenActionRow}>
              <Pressable
                style={styles.editCitizenButton}
                onPress={handleEditCitizen}>
                <Pencil size={16} color={colors.primary} />

                <Text style={styles.editCitizenText}>
                  {t('citizenDetail.actions.editCitizen')}
                </Text>
              </Pressable>

              <Pressable
                style={styles.deleteCitizenButton}
                onPress={handleDeleteCitizen}>
                <Trash2 size={16} color={colors.error} />

                <Text style={styles.deleteCitizenText}>
                  {t('common.delete')}
                </Text>
              </Pressable>
            </View>

            <View style={styles.profileDivider} />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsContent}>

              {TABS.map(tab => {
                const selected = activeTab === tab.key;

                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => {
                      setActiveTab(tab.key);
                    }}
                    style={[
                      styles.tabButton,
                      selected && styles.activeTabButton,
                    ]}>

                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tabText,
                        selected && styles.activeTabText,
                      ]}>
                      {t(tab.labelKey)}
                    </Text>

                  </Pressable>
                );
              })}

            </ScrollView>
          </MnpCard>

          {renderTabContent()}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

// --------------------------------------------------
// COMMON INFO ITEM
// --------------------------------------------------

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: any;
}) => (
  <View style={styles.infoItem}>
    <Text style={styles.infoLabel}>
      {label}
    </Text>

    <Text style={styles.infoValue}>
      {String(value ?? '-')}
    </Text>
  </View>
);

// --------------------------------------------------
// DETAIL ROW
// --------------------------------------------------

const DetailRow = ({
  label,
  value,
  isLast = false,
  multiline = false,
}: {
  label: string;
  value: any;
  isLast?: boolean;
  multiline?: boolean;
}) => (
  <View
    style={[
      styles.detailRow,
      isLast && styles.lastDetailRow,
    ]}>

    <Text style={styles.label}>
      {label}
    </Text>

    <Text
      style={[
        styles.value,
        multiline && styles.multilineValue,
      ]}>
      {String(value ?? '-')}
    </Text>
  </View>
);

// --------------------------------------------------
// EMPTY STATE
// --------------------------------------------------

const ServiceEmptyState = ({
  title,
  subtitle,
  message,
}: {
  title: string;
  subtitle: string;
  message: string;
}) => {
  const {t} = useTranslation();
  return (
    <MnpCard>
      <MnpSectionTitle title={title} subtitle={subtitle} />
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateTitle}>
          {t('citizenDetail.empty.informationNotAvailable')}
        </Text>
        <Text style={styles.emptyStateMessage}>{message}</Text>
      </View>
    </MnpCard>
  );
};

// --------------------------------------------------
// STYLES
// --------------------------------------------------

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 30,
  },

  content: {
    paddingHorizontal: 14,
    paddingTop: 14,
  },

  profileCard: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },

  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },

  citizenActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },

  editCitizenButton: {
    flex: 1,
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.primaryLight,
    backgroundColor: colors.primarySurface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  editCitizenText: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },

  deleteCitizenButton: {
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    backgroundColor: colors.errorSurface,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },

  deleteCitizenText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },

  profileDetails: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },

  accountStatus: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  accountActive: {
    color: colors.successText,
  },
  accountPending: {
    color: colors.warning,
  },
  accountStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },

  profileCitizenId: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 5,
  },

  profileContact: {
    fontSize: 12,
    color: colors.slateText,
    marginTop: 7,
  },

  profileDivider: {
    height: 1,
    backgroundColor: colors.cardBorder,
    marginTop: 14,
    marginBottom: 10,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0,
    flexShrink: 0,
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
  },

  avatarText: {
    fontSize: 27,
    fontWeight: '800',
    color: colors.primary,
  },

  name: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.navyText,
    textAlign: 'left',
  },

  mobile: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 7,
  },

  tabsContent: {
    alignItems: 'center',
    gap: 7,
    paddingVertical: 2,
  },

  tabButton: {
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: colors.cardMuted,
    marginRight: 2,
  },

  activeTabButton: {
    backgroundColor: colors.primary,
  },

  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.slateText,
  },

  activeTabText: {
    color: colors.onPrimary,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  infoItem: {
    width: '48%',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  infoLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: 7,
  },

  infoValue: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },

  detailRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  lastDetailRow: {
    borderBottomWidth: 0,
  },

  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 6,
    fontWeight: '600',
  },

  value: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  multilineValue: {
    lineHeight: 21,
  },

  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 22,
    gap: 10,
  },

  loadingText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  emptyState: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },

  emptyStateTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.slateText,
    marginBottom: 7,
  },

  emptyStateMessage: {
    fontSize: 12,
    lineHeight: 19,
    color: colors.textSecondary,
  },

  consumerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  consumerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  consumerIconText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 15,
  },

  consumerHeaderDetails: {
    flex: 1,
  },

  consumerNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.navyText,
  },

  consumerAccountStatus: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 6,
  },

  statusBadge: {
    backgroundColor: colors.successSurface,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '700',
    color: colors.successText,
  },

  consumerDivider: {
    height: 1,
    backgroundColor: colors.cardBorder,
    marginVertical: 15,
  },

  connectionCount: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.slateText,
    marginBottom: 12,
  },

  connectionCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm + spacing.xs,
    backgroundColor: colors.surface,
  },

  connectionNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 12,
  },

  connectionButton: {
    marginTop: 18,
  },
});
