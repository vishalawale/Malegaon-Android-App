import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
} from 'react-native';
import {colors, spacing, radius} from '../theme';

export type DropdownOption = {
  id: number | string;
  label: string;
};

type Props = {
  label: string;
  options: DropdownOption[];
  selectedValue: number | string | null;
  onSelect: (value: any) => void;
  placeholder?: string;
  error?: string;
  required?: boolean;
};

export function MnpDropdown({
  label,
  options,
  selectedValue,
  onSelect,
  placeholder = 'Select an option',
  error,
  required = false,
}: Props) {
  const [visible, setVisible] = useState(false);

  // const selectedItem = options.find(
  //   item => item.id === selectedValue,
  // );

  const selectedItem = options.find(
  item => String(item.id) === String(selectedValue),
);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? ' *' : ''}
      </Text>

      <TouchableOpacity
        style={[
          styles.dropdown,
          error ? styles.errorBorder : null,
        ]}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}>
        <Text
          style={[
            styles.text,
            !selectedItem ? styles.placeholder : null,
          ]}>
          {selectedItem ? selectedItem.label : placeholder}
        </Text>
      </TouchableOpacity>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}>
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setVisible(false)}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{label}</Text>

            <FlatList
              data={options}
              keyExtractor={item => String(item.id)}
              renderItem={({item}) => (
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => {
                    onSelect(item.id);
                    setVisible(false);
                  }}>
                  <Text
                    style={[
                      styles.optionText,
                      item.id === selectedValue
                        ? styles.selectedText
                        : null,
                    ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },

  dropdown: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
  },

  text: {
    fontSize: 16,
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
    fontSize: 12,
    marginTop: spacing.xs,
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    padding: spacing.lg,
  },

  modalBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    maxHeight: '60%',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },

  option: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  optionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },

  selectedText: {
    fontWeight: '700',
    color: colors.primary,
  },
});
