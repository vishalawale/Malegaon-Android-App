// 	Allows users to select or capture a photo.
import React, {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {View, Text, Image, Pressable, StyleSheet} from 'react-native';
import {UserRound, ImagePlus, Camera, Trash2} from 'lucide-react-native';
import {colors, controlSize, radius, spacing, typography} from '../theme';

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
  const {t} = useTranslation();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [uri]);

  return (
    <View style={styles.container}>
      {uri && !imageFailed ? (
        <Image
          source={{uri}}
          style={styles.image}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <View style={styles.placeholder}>
          <UserRound size={28} color={colors.primary} />
        </View>
      )}

      <View style={styles.details}>
        <Text style={styles.title}>{t('photoPicker.title')}</Text>
        <Text style={styles.subtitle}>
          {fileName || t('photoPicker.optional')}
        </Text>

        <View style={styles.actions}>
          <Pressable style={styles.action} onPress={onGalleryPress}>
            <ImagePlus size={15} color={colors.primary} />
            <Text style={styles.actionText}>{t('photoPicker.gallery')}</Text>
          </Pressable>

          <Pressable style={styles.action} onPress={onCameraPress}>
            <Camera size={15} color={colors.primary} />
            <Text style={styles.actionText}>{t('photoPicker.camera')}</Text>
          </Pressable>

          {!!uri && (
            <Pressable style={styles.remove} onPress={onRemovePress}>
              <Trash2 size={16} color={colors.error} />
            </Pressable>
          )}
        </View>

        <Text style={styles.note}>{t('photoPicker.note')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    marginBottom: spacing.md,
  },
  image: {
    width: 58,
    height: 58,
    borderRadius: radius.full,
  },
  placeholder: {
    width: 58,
    height: 58,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    marginLeft: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: controlSize.touchTarget,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  actionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  remove: {
    width: controlSize.touchTarget,
    height: controlSize.touchTarget,
    borderRadius: radius.sm,
    backgroundColor: colors.errorSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    fontSize: typography.fontSize.xs,
    color: colors.warning,
    marginTop: spacing.xs,
  },
});
