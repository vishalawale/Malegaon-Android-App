
import React, {useCallback, useEffect, useMemo, useState} from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';

import {
  Search,
  UserRound,
  Phone,
  MapPin,
  ChevronRight,
} from 'lucide-react-native';

import {citizenApi} from '../service/citizenApi';
import type {Citizen} from '../types/citizenTypes';

import {RootStackParamList} from '@app/navigation/types';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpAppHeader} from '@shared/components/MnpAppHeader';
import {MnpCard} from '@shared/components/MnpCard';
import {MnpTextInput} from '@shared/components/MnpTextInput';
import {MnpDropdown} from '@shared/components/MnpDropdown';
import {MnpButton} from '@shared/components/MnpButton';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MainTabs'
>;

type CitizenRecord = Citizen & {
  status?: string;
  propertyNumber?: string;
  plotNo?: string;
};

type FilterType = 'all' | 'verified' | 'pending';

export const SearchCitizenScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  const [searchText, setSearchText] = useState('');
  const [citizens, setCitizens] = useState<CitizenRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [activeFilter, setActiveFilter] =
    useState<FilterType>('all');

  const [selectedWard, setSelectedWard] =
    useState<number | string>('all');

  // 1. Load Citizens from API
  const fetchCitizens = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');

      const response = await citizenApi.getPaginatedCitizens({
        pageNumber: 1,
        pageSize: 100,
      });

      console.log(
        'Citizen API Response:',
        JSON.stringify(response, null, 2),
      );

      const result = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.data?.items)
        ? response.data.items
        : Array.isArray(response?.data?.records)
        ? response.data.records
        : [];

      setCitizens(result);
      
      if (result.length === 0) {
        setErrorMessage('No citizens available');
      }
    } catch (error) {
      console.log('Citizen List Error:', error);
      setCitizens([]);
      setErrorMessage('Unable to load citizens. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 2. Automatically load list when page opens
  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  // 3. Dynamic Ward Options
  const wardOptions = useMemo(() => {
    const uniqueWards = Array.from(
      new Set(citizens.map(item => item.wardId)),
    );

    return [
      {id: 'all', label: 'All Wards'},
      ...uniqueWards.map(ward => ({
        id: ward,
        label: `Ward ${ward}`,
      })),
    ];
  }, [citizens]);

  // 4. Search Ranking + Ward + Status Filtering
  const sortedCitizens = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    const filtered = citizens.filter(citizen => {
      const wardMatch =
        selectedWard === 'all' ||
        String(citizen.wardId) === String(selectedWard);

      const status = String(citizen.status ?? '')
        .toLowerCase()
        .trim();

      const statusMatch =
        activeFilter === 'all' ||
        (activeFilter === 'verified' &&
          ['verified', 'active'].includes(status)) ||
        (activeFilter === 'pending' &&
          ['pending', 'unverified'].includes(status));

      return wardMatch && statusMatch;
    });

    if (!search) {
      return filtered;
    }

    const getMatchScore = (citizen: CitizenRecord) => {
      const name = String(citizen.name ?? '').toLowerCase();
      const nameMr = String(citizen.nameMr ?? '').toLowerCase();
      const mobile = String(citizen.mobile ?? '');
      const userId = String(citizen.userId ?? '').toLowerCase();

      // Exact match
      if (
        name === search ||
        nameMr === search ||
        mobile === search ||
        userId === search
      ) {
        return 0;
      }

      // Name starts with searched text
      if (
        name.startsWith(search) ||
        nameMr.startsWith(search)
      ) {
        return 1;
      }

      // Name contains searched text
      if (
        name.includes(search) ||
        nameMr.includes(search)
      ) {
        return 2;
      }

      // Mobile or User ID match
      if (
        mobile.includes(search) ||
        userId.includes(search)
      ) {
        return 3;
      }

      // Other citizens remain in the list
      return 4;
    };

    return [...filtered].sort(
      (a, b) => getMatchScore(a) - getMatchScore(b),
    );
  }, [citizens, searchText, selectedWard, activeFilter]);

  // 5. Citizen Initials
  const getInitials = (name: string) => {
    return name
      .trim()
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(word => word.charAt(0).toUpperCase())
      .join('');
  };

  // 6. Citizen Card
  const renderCitizen = ({item}: {item: CitizenRecord}) => {
    const status = String(item.status ?? '').toLowerCase();

    const isVerified = ['verified', 'active'].includes(status);
    const hasStatus = status.length > 0;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate('CitizenDetail', {
            citizen: item,
          })
        }>
        <MnpCard style={styles.citizenCard}>
          <View style={styles.cardTop}>
            <View style={styles.avatar}>
              {item.profilePhotoUrl ? (
                <UserRound size={25} color="#244B91" />
              ) : (
                <Text style={styles.initials}>
                  {getInitials(item.name || 'C')}
                </Text>
              )}
            </View>

            <View style={styles.citizenInfo}>
              <Text style={styles.citizenName}>
                {item.name}
              </Text>

              <Text style={styles.marathiName}>
                {item.nameMr}
              </Text>
            </View>

            {hasStatus && (
              <View
                style={[
                  styles.statusBadge,
                  isVerified
                    ? styles.verifiedBadge
                    : styles.pendingBadge,
                ]}>
                <Text
                  style={[
                    styles.statusText,
                    isVerified
                      ? styles.verifiedText
                      : styles.pendingText,
                  ]}>
                  {item.status}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.detailsRow}>
            <View style={styles.detailItem}>
              <Phone size={15} color="#64748B" />
              <Text style={styles.detailText}>
                {item.mobile}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <MapPin size={15} color="#64748B" />
              <Text style={styles.detailText}>
                Ward {item.wardId}
              </Text>
            </View>
          </View>

          <View style={styles.cardBottom}>
            <Text style={styles.propertyText}>
              Property No: {item.propertyNumber || item.plotNo || '—'}
            </Text>

            <ChevronRight size={19} color="#64748B" />
          </View>
        </MnpCard>
      </TouchableOpacity>
    );
  };

  // 7. Filter Chips
  const renderFilter = (
    title: string,
    value: FilterType,
  ) => {
    const selected = activeFilter === value;

    return (
      <TouchableOpacity
        key={value}
        activeOpacity={0.8}
        onPress={() => setActiveFilter(value)}
        style={[
          styles.filterChip,
          selected && styles.activeFilterChip,
        ]}>
        <Text
          style={[
            styles.filterText,
            selected && styles.activeFilterText,
          ]}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenContainer>
      <StatusBar
  // backgroundColor="#203F91"
  barStyle="light-content"
  // translucent={false}
/>

      <View style={styles.container}>
        <FlatList
          data={sortedCitizens}
          keyExtractor={item =>
            String(item.id ?? item.userId)
          }
          renderItem={renderCitizen}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}

          ListHeaderComponent={
            <View>
              {/* Header */}
              <MnpAppHeader
                title="Search Citizen"
                subtitle="Find & verify Nagar Panchayat records"
              />

              <View style={styles.content}>

                {/* Search Bar */}
                <View style={styles.searchContainer}>
                  <Search size={21} color="#64748B" />

                  <View style={styles.searchInputContainer}>
                    <MnpTextInput
                      label=""
                      placeholder="Name, Marathi, mobile, MNP ID, Aadhaar..."
                      value={searchText}
                      onChangeText={setSearchText}
                      returnKeyType="search"
                      autoCapitalize="none"
                      style={styles.searchInput}
                    />
                  </View>
                </View>

                {/* Search Result Message */}
                {searchText.trim().length > 0 && (
                  <Text style={styles.searchResultText}>
                    Search results for "{searchText}"
                  </Text>
                )}

                {/* Filter Tabs */}
                <View style={styles.filterContainer}>
                  {renderFilter('All Records', 'all')}
                  {renderFilter('Verified', 'verified')}
                  {renderFilter('Pending', 'pending')}
                </View>

                {/* Ward Dropdown */}
                <View style={styles.wardContainer}>
                  <MnpDropdown
                    label=""
                    options={wardOptions}
                    selectedValue={selectedWard}
                    onSelect={setSelectedWard}
                    placeholder="All Wards"
                  />
                </View>

                {/* Directory Heading */}
                <View style={styles.listHeader}>
                  <View>
                    <Text style={styles.sectionTitle}>
                      Citizen Directory
                    </Text>
                    <Text style={styles.sectionSubtitle}>
                      Search and manage citizen records
                    </Text>
                  </View>

                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>
                      {sortedCitizens.length} Citizens
                    </Text>
                  </View>
                </View>

                {isLoading && (
                  <ActivityIndicator
                    size="large"
                    color="#244B91"
                    style={styles.loader}
                  />
                )}

                {!!errorMessage && !isLoading && (
                  <Text style={styles.errorText}>
                    {errorMessage}
                  </Text>
                )}
              </View>
            </View>
          }

          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Search size={32} color="#244B91" />
                </View>

                <Text style={styles.emptyTitle}>
                  No Citizen Found
                </Text>

                <Text style={styles.emptySubtitle}>
                  No matching citizen records available
                </Text>
              </View>
            ) : undefined
          }

          ListFooterComponent={<View style={{height: 90}} />}
        />

        {/* Add Citizen Button */}
        <View style={styles.addButtonContainer}>
          <MnpButton
            title="Add New Citizen"
            onPress={() =>
              navigation.navigate('AddCitizenScreen')
            }
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FC',
  },

  listContent: {
    paddingBottom: 15,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE4F0',
    borderRadius: 14,
    paddingHorizontal: 13,
    minHeight: 58,
    marginBottom: 17,
  },

  searchInputContainer: {
    flex: 1,
    marginLeft: 10,
    justifyContent: 'center',
  },

  searchInput: {
    minHeight: 48,
    borderWidth: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    fontSize: 13,
  },

  searchResultText: {
    fontSize: 12,
    color: '#244B91',
    fontWeight: '600',
    marginBottom: 12,
  },

  filterContainer: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 14,
  },

  filterChip: {
    flex: 1,
    minHeight: 40,
    paddingHorizontal: 5,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#DCE4F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeFilterChip: {
    backgroundColor: '#244B91',
    borderColor: '#244B91',
  },

  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  wardContainer: {
    marginBottom: 9,
  },

  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172B4D',
  },

  sectionSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },

  countBadge: {
    backgroundColor: '#E8EFFB',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 20,
  },

  countText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#244B91',
  },

  citizenCard: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 15,
    borderColor: '#E1E8F2',
    marginBottom: 11,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: '#E8EFFB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  initials: {
    fontSize: 16,
    fontWeight: '700',
    color: '#244B91',
  },

  citizenInfo: {
    flex: 1,
    marginLeft: 11,
  },

  citizenName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172B4D',
  },

  marathiName: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },

  verifiedBadge: {
    backgroundColor: '#DCFCE7',
  },

  pendingBadge: {
    backgroundColor: '#FEF3C7',
  },

  statusText: {
    fontSize: 10,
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
    backgroundColor: '#E9EEF5',
    marginVertical: 13,
  },

  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 18,
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  detailText: {
    fontSize: 12,
    color: '#475569',
    marginLeft: 6,
  },

  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  propertyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },

  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 35,
    paddingBottom: 30,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#E8EFFB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172B4D',
    marginTop: 13,
  },

  emptySubtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 7,
  },

  errorText: {
    fontSize: 13,
    color: '#DC2626',
    marginBottom: 10,
  },

  loader: {
    marginVertical: 20,
  },

  addButtonContainer: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    right: 16,
    elevation: 6,
  },
});
