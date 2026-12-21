//Displays screen title, logged-in username, profile icon or header actions.
import React from 'react';
import {useTranslation} from 'react-i18next';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  StatusBar,
  Text,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Bell, ChevronLeft, MapPin} from 'lucide-react-native';
import {colors, controlSize, radius, spacing, typography} from '../theme';

export type MnpAppProps = {
  logoSource?: ImageSourcePropType;
  title?: string;
  subtitle?: string;
  fullName?: string;
  municipalityName?: string;
  assignedZone?: string;
  ward?: string;
  employeeId?: string;
  gpsReady?: boolean;
  hasNotification?: boolean;
  onGpsPress?: () => void;
  onNotificationPress?: () => void;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightIcon?: React.ReactNode;
};

export const MnpAppHeader = ({
  logoSource,
  title,
  subtitle,
  fullName,
  municipalityName,
  assignedZone,
  ward,
  employeeId,
  gpsReady = false,
  hasNotification = false,
  onGpsPress,
  onNotificationPress,
  showBackButton = false,
  onBackPress,
  rightIcon,
}: MnpAppProps) => {
  const {t} = useTranslation();
  const navigation = useNavigation();

  if (showBackButton) {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <View style={[styles.container, styles.featureHeader]}>
          <Pressable
            style={styles.actionButton}
            onPress={onBackPress ?? (() => navigation.goBack())}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            hitSlop={8}>
            <ChevronLeft size={controlSize.icon} color={colors.onPrimary} />
          </Pressable>
          <View style={styles.featureText}>
            {!!title && <Text style={styles.featureTitle}>{title}</Text>}
            {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
          <View style={styles.rightIcon}>{rightIcon}</View>
        </View>
      </>
    );
  }

  const hasUserDetails =
    !!fullName || !!municipalityName || !!assignedZone || !!ward || !!employeeId;

  return (
    <>
      <StatusBar barStyle="light-content" />
      <View style={styles.container}>
        <View style={styles.appHeader}>
          {logoSource && (
            <View style={styles.logoContainer}>
              <Image
                source={logoSource}
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel={t('common.municipalLogo')}
              />
            </View>
          )}

          {(title || subtitle || hasUserDetails) && (
            <View style={styles.headerText}>
              {!!title && <Text style={styles.appTitle}>{title}</Text>}
              {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
              {hasUserDetails && (
                <>
                  {!!fullName && (
                    <Text style={styles.greeting}>{t('common.greeting', {name: fullName})}</Text>
                  )}
                  {!!municipalityName && (
                    <Text style={styles.municipality}>{municipalityName}</Text>
                  )}
                  {(assignedZone || ward || employeeId) && (
                    <Text style={styles.userDetails}>
                      {assignedZone ? t('common.assignedZone', {zone: assignedZone}) : ''}
                      {assignedZone && (ward || employeeId) ? ' · ' : ''}
                      {ward ? t('common.wardNumber', {number: ward}) : ''}
                      {ward && employeeId ? ' · ' : ''}
                      {employeeId ? t('common.id', {id: employeeId}) : ''}
                    </Text>
                  )}
                </>
              )}
            </View>
          )}

          {(onGpsPress || onNotificationPress) && (
            <View style={styles.actions}>
              {onGpsPress && (
                <Pressable
                  style={styles.gpsButton}
                  onPress={onGpsPress}
                  accessibilityRole="button"
                  accessibilityLabel={gpsReady ? t('common.gpsReady') : t('common.gps')}>
                  <MapPin
                    size={controlSize.icon}
                    color={gpsReady ? colors.success : colors.onPrimary}
                  />
                  <Text style={styles.actionLabel}>
                    {gpsReady ? t('common.gpsReady') : t('common.gps')}
                  </Text>
                </Pressable>
              )}
              {onNotificationPress && (
                <Pressable
                  style={styles.actionButton}
                  onPress={onNotificationPress}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.notifications')}>
                  <Bell size={controlSize.icon} color={colors.onPrimary} />
                  {hasNotification && <View style={styles.notificationDot} />}
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureHeader: {
    minHeight: controlSize.touchTarget + spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    padding: spacing.xs,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  headerText: {
    flex: 1,
  },
  appTitle: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.extrabold,
  },
  subtitle: {
    color: colors.primaryLight,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xxs,
  },
  greeting: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  municipality: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    marginTop: spacing.xxs,
  },
  userDetails: {
    color: colors.primaryLight,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  gpsButton: {
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.onPrimaryOverlay,
  },
  actionButton: {
    width: controlSize.touchTarget,
    height: controlSize.touchTarget,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.onPrimaryOverlay,
  },
  actionLabel: {
    color: colors.onPrimary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  rightIcon: {
    width: controlSize.touchTarget,
    minHeight: controlSize.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    width: spacing.sm,
    height: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accentGold,
  },
});
