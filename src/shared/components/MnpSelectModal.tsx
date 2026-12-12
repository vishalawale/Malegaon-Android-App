
import React, {useState} from 'react';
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
  placeholder = 'Select',
  error,
  loading = false,
  required = false,
}: Props) {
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
          {selected?.label || placeholder}
        </Text>

        {loading ? (
          <ActivityIndicator color="#203F91" />
        ) : (
          <ChevronDown size={20} color="#64748B" />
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
                  No data available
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
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 7,
  },
  select: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#DCE3EF',
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: {
    flex: 1,
    fontSize: 13,
    color: '#1E293B',
  },
  placeholder: {
    color: '#94A3B8',
  },
  errorBorder: {
    borderColor: '#DC2626',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 11,
    marginTop: 5,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    maxHeight: '70%',
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#203F91',
    marginBottom: 15,
  },
  option: {
    paddingVertical: 15,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  selectedOption: {
    backgroundColor: '#EEF2FF',
  },
  optionText: {
    fontSize: 14,
    color: '#1E293B',
  },
  selectedText: {
    color: '#203F91',
    fontWeight: '700',
  },
  empty: {
    textAlign: 'center',
    padding: 20,
    color: '#64748B',
  },
  cancel: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#203F91',
  },
});
