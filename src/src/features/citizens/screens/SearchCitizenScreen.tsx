import React, {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {citizenApi} from '../service/citizenApi';
import type{Citizen} from '../types/citizenTypes';
import{MnpAppHeader} from '../../../shared/components/MnpAppHeader';
import {ScreenContainer} from '@shared/components/ScreenContainer';

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import {
  Search,
  UserRound,
  Phone,
  MapPin,
  Plus,
  ChevronRight,
} from 'lucide-react-native';

import {RootStackParamList} from '@app/navigation/types';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'MainTabs'
>;

export const SearchCitizenScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  const [searchText, setSearchText] = useState('');
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  

const handleSearch = async () => {
  if (!searchText.trim()) {
    setCitizens([]);
    setErrorMessage('Please enter name or mobile number');
    return;
  }

  try {
    setIsLoading(true);
    setErrorMessage('');

    const response = await citizenApi.getPaginatedCitizens({
      pageNumber: 1,
      pageSize: 20,
      search: searchText.trim(),
    });

    console.log(
      'Citizen API Response:',
      JSON.stringify(response, null, 2),
    );

    const result =
      Array.isArray(response)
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

    
//     // setCitizens(result);

//     const search = searchText.trim().toLowerCase();

// const sortedResult = [...result].sort((a, b) => {
//   const nameA = String(a.name ?? '').toLowerCase();
//   const nameB = String(b.name ?? '').toLowerCase();

//   const mobileA = String(a.mobile ?? '');
//   const mobileB = String(b.mobile ?? '');

//   const aMatch =
//     nameA.includes(search) || mobileA.includes(search);

//   const bMatch =
//     nameB.includes(search) || mobileB.includes(search);

//   if (aMatch && !bMatch) return -1;
//   if (!aMatch && bMatch) return 1;

//   return 0;
// });

// setCitizens(sortedResult);

    const search = searchText.trim().toLowerCase();

    const filteredResult = result.filter((citizen: Citizen) => {
      const name = String(citizen.name ?? '').toLowerCase();
      const mobile = String(citizen.mobile ?? '');

      return (
        name.includes(search) ||
        mobile.includes(search)
      );
    });

    setCitizens(filteredResult);

    if (filteredResult.length === 0) {
      setErrorMessage('Citizen not found');
    }
    if (result.length === 0) {
      setErrorMessage('Citizen not found');
    }
  } catch (error: any) {
    console.log('Citizen Search Error:', error);

    setCitizens([]);
    setErrorMessage('Unable to search citizen. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

  // const handleSearch = async () => {
  //   if (!searchText.trim()) {
  //     setCitizens([]);
  //     setErrorMessage('Please enter name or mobile number');
  //     return;
  //   }

  //   try {
  //     setIsLoading(true);
  //     setErrorMessage('');

  //     const response = await citizenApi.getPaginatedCitizens({
  //       pageNumber: 1,
  //       pageSize: 20,
  //       search: searchText.trim(),
  //     });
  //     console.log('Citizen API Response:', response);

  //     const result = Array.isArray(response)
  //       ? response
  //       : response?.data ?? response?.items ?? response?.records ?? [];

  //     setCitizens(Array.isArray(result) ? result : []);

  //     if (!result || result.length === 0) {
  //       setErrorMessage('Citizen not found');
  //     }
  //   } catch (error: any) {
  //     console.log('Citizen Search Error:', error.message);

  //     setCitizens([]);
  //     setErrorMessage('Unable to search citizen. Please try again.');
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  
  const renderCitizen = ({item}: {item: Citizen}) => {
    return (
     <TouchableOpacity
  style={styles.citizenCard}
  activeOpacity={0.8}
  onPress={() => {
    navigation.navigate('CitizenDetail', {
      citizen: item,
    });
  }}>
        <View style={styles.avatar}>
          <UserRound size={24} color="#1E3A8A" />
        </View>

        <View style={styles.citizenInfo}>
          <Text style={styles.citizenName}>{item.name}</Text>

          <View style={styles.infoRow}>
            <Phone size={14} color="#64748B" />
            <Text style={styles.infoText}>{item.mobile}</Text>
          </View>

          <View style={styles.infoRow}>
            <MapPin size={14} color="#64748B" />
            <Text style={styles.infoText}>Ward ID: {item.wardId}</Text>
          </View>
        </View>

        <ChevronRight size={20} color="#94A3B8" />
      </TouchableOpacity>
    );
  };
  return (
  <ScreenContainer>
    <StatusBar barStyle="light-content" />

    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header - Same as HomeScreen */}
      <MnpAppHeader
        title="Search Citizen"
        subtitle="Find and manage citizens"
      />

      

      <View style={styles.content}>

      {/* Search Input */}
      <View style={styles.searchBox}>
        <TouchableOpacity onPress={handleSearch} activeOpacity={0.7} style={styles.searchAction}>
          <Search size={21} color="#1E3A8A" />
        </TouchableOpacity>

        <TextInput
          style={styles.searchInput}
          placeholder="Name, mobile, property ID"
          placeholderTextColor="#94A3B8"
          value={searchText}
          onChangeText={setSearchText}
          keyboardType="default"
          autoCapitalize="none"
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
      </View>

      {/* List Header */}
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Citizen List</Text>

        <Text style={styles.countText}>
          {citizens.length} Citizens
        </Text>
      </View>

      {isLoading && (
        <ActivityIndicator
          size="large"
          color="#1E3A8A"
          style={{marginVertical: 20}}
        />
      )}
      {errorMessage !== '' && !isLoading && (
        <Text style={styles.emptyTitle}>
          {errorMessage}
        </Text>
      )}
      {/* Citizen List */}
      <FlatList
        data={citizens}
        keyExtractor={item => String(item.id ?? item.userId)}
        renderItem={renderCitizen}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Search size={35} color="#CBD5E1" />

            <Text style={styles.emptyTitle}>No Citizen Found</Text>

            <Text style={styles.emptySubtitle}>
              Try searching with another name or mobile number
            </Text>
          </View>
        }
      />

      {/* Add Citizen Button */}
      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AddCitizenScreen')}>
        <Plus size={22} color="#FFFFFF" />

        <Text style={styles.addButtonText}>Add Citizen</Text>
      </TouchableOpacity>
    </View>

    </ScrollView>

   </ScreenContainer>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    
  },

  scrollContent: {
  paddingBottom: 100,
},

content: {
  paddingHorizontal: 20,
  paddingTop: 20,
},

  searchBox: {
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 24,
  },

  searchAction: {width: 32, height: 42, alignItems: 'center', justifyContent: 'center'},

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#0F172A',
  },

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },

  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },

  listContent: {
    paddingBottom: 100,
  },

  citizenCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  citizenInfo: {
    flex: 1,
  },

  citizenName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 7,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },

  infoText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 6,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingTop: 55,
    paddingHorizontal: 25,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E3A8A',
    marginTop: 15,
  },

  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  addButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 56,
    borderRadius: 17,
    backgroundColor: '#1E3A8A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },

  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 9,
  },
});
