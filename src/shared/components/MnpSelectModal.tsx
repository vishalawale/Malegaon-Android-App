// Modal popup for selecting options from a list.
import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {ChevronDown} from 'lucide-react-native';
import {colors, controlSize, radius, spacing, typography} from '../theme';

export type SelectOption = {
  id: number | string;
  label: string;
};

type Props = {
  label: string;
  options: SelectOption[];
  selectedValue: number | string | null;
  onSelect: (value: number | string) => void;
  placeholder?: string;
  error?: string;
  loading?: boolean;
  required?: boolean;
};

export function MnpSelectModal({
  label,
  options,
  selectedValue,
  onSelect,
  placeholder,
  error,
  loading = false,
  required = false,
}: Props) {
  const {t} = useTranslation();
  const [visible, setVisible] = useState(false);

  const selected = options.find(
    item => String(item.id) === String(selectedValue),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}{required ? ' *' : ''}
      </Text>

      <TouchableOpacity
        style={[
          styles.select,
          error && styles.errorBorder,
        ]}
        disabled={loading}
        activeOpacity={0.8}
        onPress={() => setVisible(true)}>

        <Text style={[
          styles.value,
          !selected && styles.placeholder,
        ]}>
          {selected?.label || placeholder || t('common.select')}
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <ChevronDown size={20} color={colors.textSecondary} />
        )}
      </TouchableOpacity>

      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}>

        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.title}>{label}</Text>

            <FlatList
              data={options}
              keyExtractor={item => String(item.id)}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.empty}>
                  {t('common.noData')}
                </Text>
              }
              renderItem={({item}) => {
                const isSelected =
                  String(item.id) === String(selectedValue);

                return (
                  <TouchableOpacity
                    style={[
                      styles.option,
                      isSelected && styles.selectedOption,
                    ]}
                    onPress={() => {
                      onSelect(item.id);
                      setVisible(false);
                    }}>
                    <Text style={[
                      styles.optionText,
                      isSelected && styles.selectedText,
                    ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <TouchableOpacity
              style={styles.cancel}
              onPress={() => setVisible(false)}>
              <Text style={styles.cancelText}>{t('common.cancel')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.slateText,
    marginBottom: spacing.xs + 1,
  },
  select: {
    minHeight: controlSize.touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },
  placeholder: {
    color: colors.textSecondary,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xs,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
    color: colors.primary,
    marginBottom: spacing.md,
  },
  option: {
    minHeight: controlSize.touchTarget,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  selectedOption: {
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },
  selectedText: {
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
  empty: {
    textAlign: 'center',
    padding: spacing.lg,
    color: colors.textSecondary,
  },
  cancel: {
    minHeight: controlSize.touchTarget,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
});
