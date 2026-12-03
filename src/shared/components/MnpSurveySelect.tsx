import React, {useState} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';

import {ChevronDown, Check} from 'lucide-react-native';

type MnpSurveySelectProps = {
  label: string;
  value: string;
  placeholder?: string;
  options: string[];
  onSelect: (value: string) => void;
};

export const MnpSurveySelect = ({
  label,
  value,
  placeholder = 'Select',
  options,
  onSelect,
}: MnpSurveySelectProps) => {
  const [visible, setVisible] = useState(false);

  const handleSelect = (item: string) => {
    onSelect(item);
    setVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.dropdown}
        onPress={() => setVisible(true)}>
        <Text
          style={[
            styles.dropdownText,
            !value && styles.placeholder,
          ]}>
          {value || placeholder}
        </Text>

        <ChevronDown
          size={20}
          color="#475569"
        />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.overlay}
          onPress={() => setVisible(false)}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {label}
            </Text>

            <FlatList
              data={options}
              keyExtractor={item => item}
              renderItem={({item}) => {
                const selected = item === value;

                return (
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={styles.option}
                    onPress={() => handleSelect(item)}>
                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.selectedText,
                      ]}>
                      {item}
                    </Text>

                    {selected && (
                      <Check
                        size={18}
                        color="#203F91"
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setVisible(false)}>
              <Text style={styles.cancelText}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 14,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 7,
  },

  dropdown: {
    height: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },

  placeholder: {
    color: '#9CA3AF',
    fontWeight: '400',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '75%',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#203F91',
    marginBottom: 15,
  },

  option: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 12,
  },

  optionText: {
    fontSize: 14,
    color: '#1E293B',
  },

  selectedText: {
    color: '#203F91',
    fontWeight: '700',
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: 15,
  },

  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#203F91',
  },
});