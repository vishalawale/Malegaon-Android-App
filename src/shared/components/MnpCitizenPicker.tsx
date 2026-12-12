
import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';

import {Search, ChevronDown, X} from 'lucide-react-native';

export interface CitizenOption {
  citizenId: number;
  name: string;
  mobile?: string;
  email?: string | null;
  wardId?: number | null;
  wardName?: string | null;
  addressId?: number | null;
  address?: string | null;
}

interface Props {
  citizens: CitizenOption[];
  selectedCitizenId: number | null;
  onSelect: (citizen: CitizenOption) => void;
  loading?: boolean;
}

export const MnpCitizenPicker: React.FC<Props> = ({
  citizens,
  selectedCitizenId,
  onSelect,
  loading = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');

  const selectedCitizen = citizens.find(
    item => item.citizenId === selectedCitizenId,
  );

  const filteredCitizens = useMemo(() => {
    const value = search.trim().toLowerCase();

    return citizens.filter(item =>
      [
        item.name,
        item.mobile,
        item.email,
        item.wardName,
      ].some(field =>
        String(field ?? '').toLowerCase().includes(value),
      ),
    );
  }, [citizens, search]);

  const handleSelect = (citizen: CitizenOption) => {
    onSelect(citizen);
    setVisible(false);
    setSearch('');
  };

  return (
    <>
      <Text style={styles.label}>
        नागरिक निवडा (Select Citizen)
      </Text>

      <TouchableOpacity
        style={styles.input}
        activeOpacity={0.8}
        onPress={() => setVisible(true)}>

        <Text
          numberOfLines={1}
          style={[
            styles.inputText,
            !selectedCitizen && styles.placeholder,
          ]}>
          {selectedCitizen?.name || 'Select Citizen'}
        </Text>

        <ChevronDown size={19} color="#64748B" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}>

        <View style={styles.overlay}>
          <View style={styles.modal}>

            <View style={styles.header}>
              <Text style={styles.title}>Select Citizen</Text>

              <TouchableOpacity onPress={() => setVisible(false)}>
                <X size={23} color="#475569" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Search size={18} color="#64748B" />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search name or mobile number"
                placeholderTextColor="#94A3B8"
                style={styles.searchInput}
              />
            </View>

            {loading ? (
              <Text style={styles.empty}>
                Loading citizens...
              </Text>
            ) : (
              <FlatList
                data={filteredCitizens}
                keyExtractor={item => String(item.citizenId)}
                keyboardShouldPersistTaps="handled"
                renderItem={({item}) => (
                  <TouchableOpacity
                    style={styles.citizenItem}
                    onPress={() => handleSelect(item)}>

                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {item.name?.charAt(0)?.toUpperCase() || 'C'}
                      </Text>
                    </View>

                    <View style={{flex: 1}}>
                      <Text style={styles.name}>
                        {item.name}
                      </Text>

                      <Text style={styles.details}>
                        {item.mobile || 'No mobile number'}
                      </Text>

                      <Text style={styles.details}>
                        {item.wardName || 'Ward unavailable'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.empty}>
                    No citizens found
                  </Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 7,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#D9DEE8',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputText: {
    flex: 1,
    color: '#1E293B',
    fontSize: 14,
  },
  placeholder: {
    color: '#94A3B8',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    maxHeight: '75%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172B4D',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D9DEE8',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    height: 43,
    marginLeft: 8,
    color: '#172B4D',
  },
  citizenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0F4',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3E7DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontWeight: '800',
    color: '#501900',
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172B4D',
  },
  details: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 3,
  },
  empty: {
    textAlign: 'center',
    padding: 20,
    color: '#64748B',
  },
});
