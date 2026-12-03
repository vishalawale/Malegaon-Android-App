
import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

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
};

export function MnpDropdown({
  label,
  options,
  selectedValue,
  onSelect,
  placeholder = 'निवडा',
  error,
  required = false,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedOption = options.find(
    item => String(item.id) === String(selectedValue),
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? ' *' : ''}
      </Text>

      <TouchableOpacity
        activeOpacity={0.8}
        style={[
          styles.dropdownButton,
          error ? styles.errorBorder : null,
        ]}
        onPress={() => setIsOpen(!isOpen)}>
        <Text
          style={[
            styles.buttonText,
            !selectedOption && styles.placeholderText,
          ]}>
          {selectedOption?.label || placeholder}
        </Text>

        <Text style={styles.arrow}>
          {isOpen ? '▴' : '▾'}
        </Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.optionsContainer}>
          {options.length === 0 ? (
            <Text style={styles.emptyText}>
              Data available नाही
            </Text>
          ) : (
            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              style={styles.optionsScroll}>
              {options.map(option => {
                const isSelected =
                  String(option.id) === String(selectedValue);

                
                return (
                  <TouchableOpacity
                    key={String(option.id)}
                    activeOpacity={0.7}
                    style={[
                      styles.option,
                      isSelected && styles.selectedOption,
                      
                    ]}
                   
                   onPress={() => {
  onSelect(option.id);
  setIsOpen(false);
}}>
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.selectedOptionText,
                      ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
    zIndex: 10,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },

  dropdownButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  buttonText: {
    fontSize: 14,
    color: colors.textPrimary,
    flex: 1,
  },

  placeholderText: {
    color: colors.textSecondary,
  },

  arrow: {
    fontSize: 15,
    color: colors.textSecondary,
    marginLeft: 10,
  },

  optionsContainer: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },

  optionsScroll: {
    maxHeight: 220,
  },

  option: {
    minHeight: 46,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  selectedOption: {
    backgroundColor: '#F6EEEE',
  },

  optionHovered: {
    backgroundColor: '#EADADA',
  },

  optionText: {
    fontSize: 14,
    color: colors.textPrimary,
  },

  selectedOptionText: {
    color: '#5A0F0F',
    fontWeight: '600',
  },

  emptyText: {
    padding: 14,
    color: colors.textSecondary,
    fontSize: 14,
  },

  errorBorder: {
    borderColor: '#D93025',
  },

  errorText: {
    color: '#D93025',
    fontSize: 12,
    marginTop: 5,
  },
});
