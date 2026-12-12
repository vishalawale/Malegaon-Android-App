import React, {useCallback, useEffect, useMemo, useState} from 'react';

import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import {useNavigation} from '@react-navigation/native';
import {Phone, Plus, Search} from 'lucide-react-native';

import {citizenApi} from '../service/citizenApi';
import type {Citizen} from '../types/citizenTypes';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpCard} from '@shared/components/MnpCard';
import {MnpDropdown} from '@shared/components/MnpDropdown';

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

const API_BASE_URL = 'http://10.0.2.2:5123';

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
  const navigation = useNavigation<any>();

  const [searchText, setSearchText] = useState('');
  const [citizens, setCitizens] = useState<CitizenRecord[]>([]);
  const [failedProfilePhotos, setFailedProfilePhotos] = useState<Set<number>>(
    new Set(),
  );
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

      console.log('Citizen API Response:', JSON.stringify(response, null, 2));

      const normalized = extractList(response)
        .map(normalizeCitizen)
        .filter(item => item.citizenId > 0 && !item.isDeleted);

      console.log('Normalized Citizens:', JSON.stringify(normalized, null, 2));

      setCitizens(normalized);
      setFailedProfilePhotos(new Set());

      if (normalized.length === 0) {
        setErrorMessage('No citizens available');
      }
    } catch (error: any) {
      console.log('Citizen List Error:', error);
      setCitizens([]);
      setErrorMessage(
        error?.response?.data?.message ??
          'Unable to load citizens. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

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
      {id: 'all', label: 'All Wards'},
      ...uniqueWards.map(ward => ({
        id: ward,
        label: `Ward ${String(ward).padStart(2, '0')}`,
      })),
    ];
  }, [citizens]);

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
    const propertyNumber = item.propertyNumber || item.plotNo;
    const wardLabel =
      item.wardName ||
      (item.wardId
        ? `Ward ${String(item.wardId).padStart(2, '0')}`
        : 'Ward unavailable');

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => {
          navigation.navigate('CitizenDetail', {
            citizen: item,
            citizenId: item.citizenId,
          });
        }}>
        <MnpCard style={styles.citizenCard}>
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              {item.profilePhotoUrl &&
              !failedProfilePhotos.has(item.citizenId) ? (
                <Image
                  source={{uri: item.profilePhotoUrl, cache: 'reload'}}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onLoad={() =>
                    console.log('Profile Photo Loaded:', item.profilePhotoUrl)
                  }
                  onError={error => {
                    console.log('Profile Photo Failed:', {
                      citizenId: item.citizenId,
                      url: item.profilePhotoUrl,
                      error: error.nativeEvent,
                    });
                    setFailedProfilePhotos(previous => {
                      const updated = new Set(previous);
                      updated.add(item.citizenId);
                      return updated;
                    });
                  }}
                />
              ) : (
                <Text style={styles.initials}>{getInitials(item.name)}</Text>
              )}
            </View>

            <View style={styles.citizenInfo}>
              <Text numberOfLines={1} style={styles.citizenName}>
                {item.name || 'Name unavailable'}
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
                <Text
                  style={[
                    styles.statusText,
                    isVerified ? styles.verifiedText : styles.pendingText,
                  ]}>
                  {isVerified ? 'Verified' : item.status}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.detailsRow}>
            <View style={styles.phoneContainer}>
              <Phone size={14} color="#3159A5" />
              <Text style={styles.phoneText}>
                {item.mobile || 'No mobile'}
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
      <View style={styles.topHeader}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Search Citizen</Text>
            <Text style={styles.headerSubtitle}>
              Find & verify Nagar Panchayat records
            </Text>
          </View>

          <View style={styles.emptyBadge}>
            <Text style={styles.emptyBadgeText}>Citizen Search</Text>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={19} color="#244B91" />
          <TextInput
            style={styles.searchInput}
            placeholder="Name, Marathi, mobile, MNP ID, Aadhaar..."
            placeholderTextColor="#94A3B8"
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            autoCapitalize="none"
          />
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.filterRow}>
          {renderFilter('All Records', 'all')}
          {renderFilter('Verified', 'verified')}
          {renderFilter('Pending', 'pending')}

          <View style={styles.wardContainer}>
            <MnpDropdown
              label=""
              options={wardOptions}
              selectedValue={selectedWard}
              onSelect={setSelectedWard}
              placeholder="All Wards"
            />
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Citizen Directory</Text>
          <Text style={styles.countText}>
            {filteredCitizens.length} Citizens
          </Text>
        </View>

        {isLoading && citizens.length === 0 && (
          <ActivityIndicator
            size="large"
            color="#244B91"
            style={styles.loader}
          />
        )}

        {!!errorMessage && !isLoading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{errorMessage}</Text>
            <TouchableOpacity
              onPress={fetchCitizens}
              style={styles.retryButton}>
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <ScreenContainer backgroundColor="#203F91">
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
              colors={['#244B91']}
            />
          }
          ListEmptyComponent={
  !isLoading ? (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyMessage}>
        No citizens found
      </Text>
    </View>
  ) : undefined
}
          ListFooterComponent={<View style={styles.listFooter} />}
        />

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.addButton}
          onPress={() => navigation.navigate('NewSurvey')}>
          <Plus size={19} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Citizen</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    paddingBottom: 12,
  },
  topHeader: {
    backgroundColor: '#203F91',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 15,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#DCE6FF',
    marginTop: 4,
  },
  emptyBadge: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginLeft: 8,
  },
  emptyBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  searchContainer: {
    height: 40,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 40,
    marginLeft: 9,
    paddingVertical: 0,
    paddingHorizontal: 0,
    fontSize: 12,
    color: '#0F172A',
  },
  content: {
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 13,
  },
  filterChip: {
    flex: 1,
    minHeight: 31,
    paddingHorizontal: 4,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeFilterChip: {
    backgroundColor: '#244B91',
    borderColor: '#244B91',
  },
  filterText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  wardContainer: {
    width: 94,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#172B4D',
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3159A5',
  },
  citizenCard: {
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 13,
    borderRadius: 17,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#244B91',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initials: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  citizenInfo: {
    flex: 1,
    marginLeft: 10,
    marginRight: 5,
  },
  citizenName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#172B4D',
  },
  marathiName: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 3,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 15,
  },
  verifiedBadge: {
    backgroundColor: '#E4F8EF',
    borderWidth: 1,
    borderColor: '#B6EBD1',
  },
  pendingBadge: {
    backgroundColor: '#FFF8E5',
    borderWidth: 1,
    borderColor: '#F5E5A8',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  verifiedText: {
    color: '#15803D',
  },
  pendingText: {
    color: '#B45309',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#EDF1F5',
    marginVertical: 10,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  phoneText: {
    fontSize: 11,
    color: '#475569',
    marginLeft: 5,
  },
  propertyBadge: {
    maxWidth: '58%',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 10,
  },
  propertyText: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  emptyContainer: {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 30,
},

emptyMessage: {
  fontSize: 15,
  color: '#6B7280',
  textAlign: 'center',
},
  noDataTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172B4D',
    marginTop: 12,
  },
  noDataSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 5,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    textAlign: 'center',
  },
  retryButton: {
    padding: 10,
  },
  retryText: {
    color: '#244B91',
    fontSize: 12,
    fontWeight: '700',
  },
  loader: {
    marginVertical: 15,
  },
  listFooter: {
    height: 85,
  },
  addButton: {
    position: 'absolute',
    right: 16,
    bottom: 12,
    minHeight: 43,
    backgroundColor: '#C65312',
    borderRadius: 24,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
