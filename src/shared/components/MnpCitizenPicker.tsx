// Searches and selects a citizen from the citizen list.
import React, {useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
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
import {colors, controlSize, radius, spacing, typography} from '../theme';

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
  const {t} = useTranslation();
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
        {t('citizenPicker.label')}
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
          {selectedCitizen?.name || t('citizenPicker.select')}
        </Text>

        <ChevronDown size={19} color={colors.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}>

        <View style={styles.overlay}>
          <View style={styles.modal}>

            <View style={styles.header}>
              <Text style={styles.title}>{t('citizenPicker.select')}</Text>

              <TouchableOpacity onPress={() => setVisible(false)}>
                <X size={23} color={colors.slateText} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Search size={18} color={colors.textSecondary} />

              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t('citizenPicker.searchPlaceholder')}
                placeholderTextColor={colors.mutedText}
                style={styles.searchInput}
              />
            </View>

            {loading ? (
              <Text style={styles.empty}>
                {t('citizenPicker.loading')}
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
                        {item.mobile || t('citizenPicker.noMobile')}
                      </Text>

                      <Text style={styles.details}>
                        {item.wardName || t('citizenPicker.wardUnavailable')}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text style={styles.empty}>
                    {t('citizenPicker.empty')}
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
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.slateText,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: controlSize.touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.fontSize.xs,
  },
  placeholder: {
    color: colors.mutedText,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    maxHeight: '75%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.navyText,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.sm + spacing.xs,
  },
  searchInput: {
    flex: 1,
    minHeight: controlSize.touchTarget,
    marginLeft: spacing.sm,
    color: colors.navyText,
  },
  citizenItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: controlSize.touchTarget,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    gap: spacing.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontWeight: '800',
    color: colors.primary,
  },
  name: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.navyText,
  },
  details: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  empty: {
    textAlign: 'center',
    padding: spacing.lg,
    color: colors.textSecondary,
  },
});
