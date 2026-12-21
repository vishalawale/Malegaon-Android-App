import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {useNavigation} from '@react-navigation/native';
import {BadgeCheck, Clock3, Phone, Plus, Search} from 'lucide-react-native';

import {citizenApi} from '../service/citizenApi';
import type {Citizen} from '../types/citizenTypes';

import {
  MnpAppHeader,
  MnpAvatar,
  MnpButton,
  MnpCard,
  MnpDropdown,
  MnpMessage,
  ScreenContainer,
} from '@shared/components';
import {colors, controlSize, radius, spacing, typography} from '@shared/theme';
import {BASE_URL} from '@shared/service/apiClient';
import {translateDisplayValue} from '@shared/localization/displayValue';

type CitizenRecord = Omit<Citizen, 'profilePhoto'> & {
  profilePhoto?: string | null;
  profilePhotoUrl?: string;
  status?: string;
  propertyNumber?: string;
  plotNo?: string;
  aadhaarLast4?: string;
};

type FilterType = 'all' | 'verified' | 'pending';

type DropdownOption = {
  id: number | string;
  label: string;
};

const API_BASE_URL = BASE_URL;

const extractList = (response: unknown): any[] => {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    return [];
  }

  const data = response as Record<string, unknown>;
  const keys = ['data', 'items', 'result', 'results', 'records', 'citizens'];

  for (const key of keys) {
    if (data[key] !== undefined) {
      const result = extractList(data[key]);
      if (result.length > 0) {
        return result;
      }
    }
  }

  return [];
};

const resolveProfilePhotoUrl = (photo: unknown): string => {
  if (!photo) {
    return '';
  }

  let value = '';

  if (typeof photo === 'string') {
    value = photo.trim();
  } else if (typeof photo === 'object') {
    const photoData = photo as Record<string, unknown>;
    const path =
      photoData.url ??
      photoData.Url ??
      photoData.path ??
      photoData.Path ??
      photoData.filePath ??
      photoData.FilePath ??
      photoData.profilePhoto ??
      photoData.ProfilePhoto;

    value = typeof path === 'string' ? path.trim() : '';
  }

  if (!value) {
    return '';
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith('//')) {
    return `https:${value}`;
  }

  return `${API_BASE_URL}/${value.replace(/^\/+/, '')}`;
};

const normalizeCitizen = (raw: any): CitizenRecord => {
  const citizenId = Number(
    raw.citizenId ??
      raw.CitizenId ??
      raw.citizenID ??
      raw.CitizenID ??
      raw.id ??
      raw.Id ??
      0,
  );

  const statusValue =
    raw.status ??
    raw.Status ??
    raw.verificationStatus ??
    raw.VerificationStatus;

  let status = statusValue ? String(statusValue) : '';

  if (!status && typeof raw.isVerified === 'boolean') {
    status = raw.isVerified ? 'Verified' : 'Pending';
  }

  if (!status && typeof raw.IsVerified === 'boolean') {
    status = raw.IsVerified ? 'Verified' : 'Pending';
  }

  if (!status && typeof raw.isActive === 'boolean') {
    status = raw.isActive ? 'Active' : 'Pending';
  }

  if (!status && typeof raw.IsActive === 'boolean') {
    status = raw.IsActive ? 'Active' : 'Pending';
  }

  const profilePhoto =
    raw.profilePhoto ??
    raw.ProfilePhoto ??
    raw.profilePhotoUrl ??
    raw.ProfilePhotoUrl ??
    raw.photoUrl ??
    raw.PhotoUrl ??
    raw.photo ??
    raw.Photo ??
    raw.imageUrl ??
    raw.ImageUrl ??
    raw.image ??
    raw.Image ??
    raw.profileImage ??
    raw.ProfileImage ??
    null;

  return {
    citizenId,
    userId: String(raw.userId ?? raw.UserId ?? ''),
    cityId: Number(raw.cityId ?? raw.CityId ?? 0),
    nameMr: String(raw.nameMr ?? raw.NameMr ?? ''),
    name: String(raw.name ?? raw.Name ?? ''),
    mobile: String(raw.mobile ?? raw.Mobile ?? ''),
    email: raw.email ?? raw.Email ?? null,
    addressId:
      raw.addressId != null || raw.AddressId != null
        ? Number(raw.addressId ?? raw.AddressId)
        : null,
    wardId:
      raw.wardId != null || raw.WardId != null
        ? Number(raw.wardId ?? raw.WardId)
        : null,
    cityName: raw.cityName ?? raw.CityName ?? null,
    wardName: raw.wardName ?? raw.WardName ?? null,
    profilePhoto,
    profilePhotoUrl: resolveProfilePhotoUrl(profilePhoto),
    preferredLanguage:
      raw.preferredLanguage ?? raw.PreferredLanguage ?? '',
    isActive: Boolean(raw.isActive ?? raw.IsActive ?? false),
    isDeleted: Boolean(raw.isDeleted ?? raw.IsDeleted ?? false),
    status,
    propertyNumber:
      raw.propertyNumber ??
      raw.PropertyNumber ??
      raw.propertyNo ??
      raw.PropertyNo ??
      '',
    plotNo:
      raw.plotNo ??
      raw.PlotNo ??
      raw.houseNo ??
      raw.HouseNo ??
      '',
    aadhaarLast4: raw.aadhaarLast4 ?? raw.AadhaarLast4 ?? '',
  } as CitizenRecord;
};

export const SearchCitizenScreen = () => {
    const {t} = useTranslation();

  const navigation = useNavigation<any>();

  const [searchText, setSearchText] = useState('');
  const [citizens, setCitizens] = useState<CitizenRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [selectedWard, setSelectedWard] = useState<number | string>('all');

  const fetchCitizens = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');

      const response = await citizenApi.getPaginatedCitizens({
        pageNumber: 1,
        pageSize: 100,
      });

      const normalized = extractList(response)
        .map(normalizeCitizen)
        .filter(item => item.citizenId > 0 && !item.isDeleted);

      setCitizens(normalized);
      if (normalized.length === 0) {
        setErrorMessage(t('searchCitizen.noCitizensAvailable'));
      }
    } catch (error: any) {
      setCitizens([]);
      setErrorMessage(
        error?.response?.data?.message ||
          t('searchCitizen.loadError'),
      );
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  const wardOptions = useMemo<DropdownOption[]>(() => {
    const uniqueWards = Array.from(
      new Set(
        citizens
          .map(item => item.wardId)
          .filter(
            (id): id is number =>
              typeof id === 'number' &&
              Number.isFinite(id) &&
              id > 0,
          ),
      ),
    ).sort((a, b) => a - b);

    return [
      {id: 'all', label: t('searchCitizen.allWards')},
      ...uniqueWards.map(ward => ({
        id: ward,
        label: t('searchCitizen.wardNumber', {number: String(ward).padStart(2, '0')}),
      })),
    ];
  }, [citizens, t]);

  const filteredCitizens = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    return citizens.filter(citizen => {
      const wardMatch =
        selectedWard === 'all' ||
        String(citizen.wardId) === String(selectedWard);

      const status = String(citizen.status ?? '').toLowerCase().trim();
      const isVerified = ['verified', 'active'].includes(status);
      const isPending = ['pending', 'unverified'].includes(status);

      const statusMatch =
        activeFilter === 'all' ||
        (activeFilter === 'verified' && isVerified) ||
        (activeFilter === 'pending' && isPending);

      const searchMatch =
        !search ||
        [
          citizen.name,
          citizen.nameMr,
          citizen.mobile,
          citizen.userId,
          citizen.citizenId,
          citizen.aadhaarLast4,
          citizen.propertyNumber,
          citizen.plotNo,
        ].some(value =>
          String(value ?? '').toLowerCase().includes(search),
        );

      return wardMatch && statusMatch && searchMatch;
    });
  }, [citizens, searchText, activeFilter, selectedWard]);

  const getInitials = (name: string) =>
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('') || 'C';

  const renderFilter = (title: string, value: FilterType) => {
    const selected = activeFilter === value;

    return (
      <TouchableOpacity
        key={value}
        activeOpacity={0.8}
        onPress={() => setActiveFilter(value)}
        style={[styles.filterChip, selected && styles.activeFilterChip]}>
        <Text style={[styles.filterText, selected && styles.activeFilterText]}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderCitizen = ({item}: {item: CitizenRecord}) => {
    const status = String(item.status ?? '').toLowerCase();
    const isVerified = ['verified', 'active'].includes(status);
    const hasStatus = status.length > 0;
    const statusLabel = isVerified
      ? t('searchCitizen.verified')
      : ['pending', 'unverified'].includes(status)
        ? t('searchCitizen.pending')
        : translateDisplayValue(item.status, t);
    const propertyNumber = item.propertyNumber || item.plotNo;
    const wardLabel =
      item.wardName ||
      (item.wardId
        ? t('searchCitizen.wardNumber', {number: String(item.wardId).padStart(2, '0')})
        : t('searchCitizen.wardUnavailable'));

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={t('searchCitizen.viewDetails', {
          name: item.name || t('searchCitizen.nameUnavailable'),
        })}
        onPress={() => {
          navigation.navigate('CitizenDetail', {
            citizen: item,
            citizenId: item.citizenId,
          });
        }}>
        <MnpCard style={styles.citizenCard}>
          <View style={styles.cardTop}>
            <MnpAvatar
              uri={item.profilePhotoUrl}
              initials={getInitials(item.name)}
              size={controlSize.touchTarget + spacing.xs}
            />

            <View style={styles.citizenInfo}>
              <Text numberOfLines={1} style={styles.citizenName}>
                {item.name || t('searchCitizen.nameUnavailable')}
              </Text>
              {!!item.nameMr && (
                <Text numberOfLines={1} style={styles.marathiName}>
                  {item.nameMr}
                </Text>
              )}
            </View>

            {hasStatus && (
              <View
                style={[
                  styles.statusBadge,
                  isVerified ? styles.verifiedBadge : styles.pendingBadge,
                ]}>
                {isVerified ? (
                  <BadgeCheck size={16} color={colors.successText} />
                ) : (
                  <Clock3 size={16} color={colors.warning} />
                )}
                <Text
                  style={[
                    styles.statusText,
                    isVerified ? styles.verifiedText : styles.pendingText,
                  ]}>
                  {statusLabel}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.detailsRow}>
            <View style={styles.phoneContainer}>
              <Phone size={14} color={colors.primary} />
              <Text style={styles.phoneText}>
                {item.mobile || t('searchCitizen.noMobile')}
              </Text>
            </View>

            <View style={styles.propertyBadge}>
              <Text numberOfLines={1} style={styles.propertyText}>
                {wardLabel}
                {propertyNumber ? ` • ${propertyNumber}` : ''}
              </Text>
            </View>
          </View>
        </MnpCard>
      </TouchableOpacity>
    );
  };

  const listHeader = (
    <View>
      <MnpAppHeader
        title={t('searchCitizen.title')}
        subtitle={t('searchCitizen.subtitle')}
      />
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Search size={controlSize.icon} color={colors.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchCitizen.searchPlaceholder')}
            placeholderTextColor={colors.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.filterRow}>
          {renderFilter(t('searchCitizen.allRecords'), 'all')}
          {renderFilter(t('searchCitizen.verified'), 'verified')}
          {renderFilter(t('searchCitizen.pending'), 'pending')}

          <View style={styles.wardContainer}>
            <MnpDropdown
              label=""
              options={wardOptions}
              selectedValue={selectedWard}
              onSelect={setSelectedWard}
              placeholder={t('searchCitizen.allWards')}
            />
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>{t('searchCitizen.directory')}</Text>
          <Text style={styles.countText}>
            {t('searchCitizen.citizensCount', {count: filteredCitizens.length})}
          </Text>
        </View>

        {isLoading && citizens.length === 0 && (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            style={styles.loader}
          />
        )}

        {!!errorMessage && !isLoading && (
          <View style={styles.errorContainer}>
            <MnpMessage message={errorMessage} type="error" />
            <MnpButton
              title={t('searchCitizen.tryAgain')}
              variant="outline"
              onPress={fetchCitizens}
              style={styles.retryButton}
            />
          </View>
        )}
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      <StatusBar barStyle="light-content" />

      <View style={styles.container}>
        <FlatList
          data={filteredCitizens}
          keyExtractor={(item, index) =>
            String(item.citizenId || item.userId || index)
          }
          renderItem={renderCitizen}
          ListHeaderComponent={listHeader}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={fetchCitizens}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
  !isLoading && !errorMessage ? (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyMessage}>
        {t('searchCitizen.noCitizensFound')}
      </Text>
    </View>
  ) : undefined
}
          ListFooterComponent={<View style={styles.listFooter} />}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={t('searchCitizen.addCitizen')}
          style={styles.addButton}
          onPress={() => navigation.navigate('NewSurvey')}>
          <Plus size={controlSize.icon} color={colors.onPrimary} />
          <Text style={styles.addButtonText}>{t('searchCitizen.addCitizen')}</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: spacing.md,
  },
  searchSection: {
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  searchContainer: {
    minHeight: controlSize.touchTarget,
    backgroundColor: colors.background,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    minHeight: controlSize.touchTarget,
    marginLeft: spacing.sm,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  filterChip: {
    flex: 1,
    minHeight: controlSize.touchTarget,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilterChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textSecondary,
  },
  activeFilterText: {
    color: colors.onPrimary,
  },
  wardContainer: {
    width: 94,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.navyText,
  },
  countText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary,
  },
  citizenCard: {
    marginHorizontal: 15,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  citizenInfo: {
    flex: 1,
    marginLeft: spacing.sm,
    marginRight: spacing.xs,
  },
  citizenName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.navyText,
  },
  marathiName: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  statusBadge: {
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
  },
  verifiedBadge: {
    backgroundColor: colors.successSurface,
    borderWidth: 1,
    borderColor: colors.success,
  },
  pendingBadge: {
    backgroundColor: colors.warningSurface,
    borderWidth: 1,
    borderColor: colors.accentGold,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  verifiedText: {
    color: colors.successText,
  },
  pendingText: {
    color: colors.warning,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.sm,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  phoneText: {
    fontSize: typography.fontSize.xs,
    color: colors.slateText,
    marginLeft: spacing.xs,
  },
  propertyBadge: {
    maxWidth: '58%',
    backgroundColor: colors.cardMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  propertyText: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.semibold,
  },
  emptyContainer: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: spacing.xl,
},

emptyMessage: {
  fontSize: typography.fontSize.sm,
  color: colors.textSecondary,
  textAlign: 'center',
},
  noDataTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.navyText,
    marginTop: spacing.md,
  },
  noDataSubtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: controlSize.touchTarget,
    justifyContent: 'center',
  },
  retryText: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  loader: {
    marginVertical: spacing.md,
  },
  listFooter: {
    height: controlSize.touchTarget + spacing.xl,
  },
  addButton: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.sm,
    minHeight: controlSize.touchTarget + spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    elevation: 6,
    shadowColor: colors.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  addButtonText: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.extrabold,
  },
});
