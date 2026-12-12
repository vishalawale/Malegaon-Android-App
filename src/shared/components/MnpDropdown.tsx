
import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {ChevronDown, ChevronUp} from 'lucide-react-native';
import {colors, spacing} from '../theme';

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
  placeholder = 'Select',
  error,
  required = false,
  loading = false,
  disabled = false,
}: Props) {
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
          {selectedOption?.label || placeholder}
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
                No data available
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
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 7,
  },
  dropdownButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonText: {
    fontSize: 13,
    color: colors.textPrimary,
    flex: 1,
  },
  placeholderText: {
    color: colors.textSecondary,
  },
  optionsContainer: {
    marginTop: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  optionsScroll: {
    maxHeight: 220,
  },
  option: {
    minHeight: 45,
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  selectedOption: {
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  selectedOptionText: {
    color: colors.primary,
    fontWeight: '700',
  },
  emptyText: {
    padding: 14,
    color: colors.textSecondary,
    fontSize: 13,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 11,
    marginTop: 5,
  },
  disabled: {
    opacity: 0.6,
  },
});
