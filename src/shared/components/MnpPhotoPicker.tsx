
import React from 'react';
import {View, Text, Image, Pressable, StyleSheet} from 'react-native';
import {UserRound, ImagePlus, Camera, Trash2} from 'lucide-react-native';
import {colors} from '../theme';

type Props = {
  uri?: string | null;
  fileName?: string;
  onGalleryPress: () => void;
  onCameraPress: () => void;
  onRemovePress: () => void;
};

export function MnpPhotoPicker({
  uri,
  fileName,
  onGalleryPress,
  onCameraPress,
  onRemovePress,
}: Props) {
  return (
    <View style={styles.container}>
      {uri ? (
        <Image source={{uri}} style={styles.image} />
      ) : (
        <View style={styles.placeholder}>
          <UserRound size={28} color={colors.primary} />
        </View>
      )}

      <View style={styles.details}>
        <Text style={styles.title}>Profile Photo</Text>
        <Text style={styles.subtitle}>
          {fileName || 'Optional profile photo'}
        </Text>

        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={onGalleryPress}>
            <ImagePlus size={15} color={colors.primary} />
            <Text style={styles.actionText}>Gallery</Text>
          </Pressable>

          <Pressable style={styles.action} onPress={onCameraPress}>
            <Camera size={15} color={colors.primary} />
            <Text style={styles.actionText}>Camera</Text>
          </Pressable>

          {!!uri && (
            <Pressable style={styles.remove} onPress={onRemovePress}>
              <Trash2 size={16} color={colors.error} />
            </Pressable>
          )}
        </View>

        <Text style={styles.note}>JPG, PNG, WEBP • Maximum 5 MB</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 13,
    backgroundColor: colors.primaryLight,
    marginBottom: 18,
  },
  image: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  placeholder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 8,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },
  actionText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  remove: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    fontSize: 10,
    color: '#B45309',
    marginTop: 4,
  },
});
