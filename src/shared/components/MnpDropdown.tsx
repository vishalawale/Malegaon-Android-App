// Reusable dropdown for selecting an option.
import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {ChevronDown, ChevronUp} from 'lucide-react-native';
import {colors, controlSize, radius, spacing, typography} from '../theme';

export type DropdownOption = {
  id: number | string;
  label: string;
};

type Props = {
  label: string;
  options: DropdownOption[];
  selectedValue: number | string | null;
  onSelect: (value: number | string) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
  loading?: boolean;
  disabled?: boolean;
};

export function MnpDropdown({
  label,
  options,
  selectedValue,
  onSelect,
  placeholder,
  error,
  required = false,
  loading = false,
  disabled = false,
}: Props) {
  const {t} = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(
    item => String(item.id) === String(selectedValue),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}{required ? ' *' : ''}
      </Text>

      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled || loading}
        style={[
          styles.dropdownButton,
          error && styles.errorBorder,
          disabled && styles.disabled,
        ]}
        onPress={() => setIsOpen(previous => !previous)}>

        <Text
          style={[
            styles.buttonText,
            !selectedOption && styles.placeholderText,
          ]}>
          {selectedOption?.label || placeholder || t('common.select')}
        </Text>

        {loading ? (
          <ActivityIndicator color={colors.primary} size="small" />
        ) : isOpen ? (
          <ChevronUp size={19} color={colors.textSecondary} />
        ) : (
          <ChevronDown size={19} color={colors.textSecondary} />
        )}
      </TouchableOpacity>

      {isOpen && !loading && (
        <View style={styles.optionsContainer}>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.optionsScroll}>
            {options.length === 0 ? (
              <Text style={styles.emptyText}>
                {t('common.noData')}
              </Text>
            ) : (
              options.map(option => {
                const selected =
                  String(option.id) === String(selectedValue);

                return (
                  <TouchableOpacity
                    key={String(option.id)}
                    style={[
                      styles.option,
                      selected && styles.selectedOption,
                    ]}
                    onPress={() => {
                      onSelect(option.id);
                      setIsOpen(false);
                    }}>
                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.selectedOptionText,
                      ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      )}

      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    zIndex: 10,
  },
  label: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  dropdownButton: {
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
  buttonText: {
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
    flex: 1,
  },
  placeholderText: {
    color: colors.textSecondary,
  },
  optionsContainer: {
    marginTop: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  optionsScroll: {
    maxHeight: 220,
  },
  option: {
    minHeight: controlSize.touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectedOption: {
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    fontSize: typography.fontSize.xs,
    color: colors.textPrimary,
  },
  selectedOptionText: {
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
  emptyText: {
    padding: spacing.md,
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xs,
  },
  disabled: {
    opacity: 0.6,
  },
});
