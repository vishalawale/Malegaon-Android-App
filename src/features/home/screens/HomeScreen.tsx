import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Building2,
  Droplets,
  MapPin,
  Plus,
  Search,
  UserRound,
  Users,
} from 'lucide-react-native';
import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {useTranslation} from 'react-i18next';
import type {MainTabParamList} from '@app/navigation/types';
import {homeService} from '@features/home/services/homeService';
import {useAuthStore} from '@features/auth/store/useAuthStore';
import {
  MnpAppHeader,
  MnpButton,
  MnpCard,
  MnpMessage,
  MnpSectionTitle,
  ScreenContainer,
} from '@shared/components';
import {colors, controlSize, radius, spacing, typography} from '@shared/theme';

type NavigationProp = BottomTabNavigationProp<MainTabParamList>;

type DashboardCounts = {
  totalCitizens: number;
  totalWards: number;
  totalProperties: number;
  totalWaterConnections: number;
};

type RecentCitizen = {
  citizenId?: number;
  CitizenId?: number;
  name?: string;
  Name?: string;
  nameMr?: string;
  mobile?: string;
  Mobile?: string;
  createdAt?: string;
  CreatedAt?: string;
};

const emptyCounts: DashboardCounts = {
  totalCitizens: 0,
  totalWards: 0,
  totalProperties: 0,
  totalWaterConnections: 0,
};

export const HomeScreen = () => {
  const {t, i18n} = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore(state => state.user);
  const [dashboardCounts, setDashboardCounts] =
    useState<DashboardCounts>(emptyCounts);
  const [recentCitizens, setRecentCitizens] = useState<RecentCitizen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRecentLoading, setIsRecentLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setDashboardError(null);
      const counts = await homeService.getDashboardCounts();
      setDashboardCounts(counts);
      setIsRecentLoading(true);
      
      const recent = await homeService.getRecentCitizens(user?.userId ?? '');
      setRecentCitizens(recent);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load dashboard data. Please try again.';
      setDashboardError(message);
    } finally {
      setIsRecentLoading(false);
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user?.userId, t]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = [
  {
    label: t('dashboard.citizens'),
    value: dashboardCounts.totalCitizens,
    Icon: Users,
  },
  {
    label: t('dashboard.wards'),
    value: dashboardCounts.totalWards,
    Icon: MapPin,
  },
  {
    label: t('dashboard.properties'),
    value: dashboardCounts.totalProperties,
    Icon: Building2,
  },
  {
    label: t('dashboard.waterConnections'),
    value: dashboardCounts.totalWaterConnections,
    Icon: Droplets,
  },
];

  return (
    <ScreenContainer>
      <StatusBar barStyle="light-content" />
      <MnpAppHeader
        logoSource={require('../../../assets/img/malegaon-logo.jpeg')}
        fullName={user?.fullName || 'Surveyor'}
        municipalityName="नगरपंचायत माळेगाव बु."
      />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadDashboard(true)}
            colors={[colors.brand]}
            tintColor={colors.brand}
          />
        }>
        <MnpSectionTitle
          title={t('dashboard.title')}
          subtitle={t('dashboard.subtitle')}
          containerStyle={styles.sectionTitle}
        />

        <View style={styles.statsGrid}>
          {stats.map(({label, value, Icon}) => (
            <MnpCard key={label} style={styles.statCard}>
              <View style={styles.statHeader}>
                <View style={styles.statIcon}>
                  <Icon size={controlSize.icon} color={colors.primary} />
                </View>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
              <Text style={styles.statValue}>
                {isLoading ? '—' : value}
              </Text>
            </MnpCard>
          ))}
        </View>

        {!!dashboardError && (
          <MnpMessage message={dashboardError} type="error" />
        )}

        <MnpCard style={styles.activityCard}>
          <View style={styles.activityHeader}>
            <MnpSectionTitle
              title={t('dashboard.recentCitizens')}
              subtitle={t('dashboard.latestRecords')}
              containerStyle={styles.activityTitle}
            />

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t('dashboard.openDirectory')}
              style={styles.directoryButton}
              onPress={() => navigation.navigate('Search')}
              activeOpacity={0.75}>
              <Text style={styles.directoryText}>
                {t('dashboard.viewAll')}
              </Text>
              <Search size={18} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {isRecentLoading ? (
            <ActivityIndicator
              accessibilityLabel={t('dashboard.loadingRecent')}
              color={colors.primary}
              style={styles.loading}
            />
          ) : recentCitizens.length === 0 ? (
            <Text style={styles.emptyText}>
              {t('dashboard.noRecentCitizens')}
            </Text>
          ) : (
            recentCitizens.map((citizen, index) => {
              const id = citizen.citizenId ?? citizen.CitizenId ?? index;

              const name =
                i18n.language === 'mr'
                  ? citizen.nameMr ??
                    citizen.name ??
                    citizen.Name ??
                    t('dashboard.nameUnavailable')
                  : citizen.name ??
                    citizen.Name ??
                    citizen.nameMr ??
                    t('dashboard.nameUnavailable');

              const mobile = citizen.mobile ?? citizen.Mobile ?? '';

              const timestamp = citizen.createdAt ?? citizen.CreatedAt;
              const parsedDate = timestamp ? new Date(timestamp) : null;

              const date =
                parsedDate && !Number.isNaN(parsedDate.getTime())
                  ? parsedDate.toLocaleDateString(i18n.language === 'mr' ? 'mr-IN' : 'en-IN')
                  : '';

              return (
                <View key={String(id)} style={styles.citizenRow}>
                  <View style={styles.recentIcon}>
                    <UserRound size={20} color={colors.primary} />
                  </View>

                  <View style={styles.citizenInfo}>
                    <Text numberOfLines={1} style={styles.citizenName}>
                      {name}
                    </Text>

                    <Text style={styles.citizenMeta}>
                      {mobile || t('dashboard.mobileUnavailable')}
                    </Text>
                  </View>

                  {!!date && (
                    <Text style={styles.dateText}>{date}</Text>
                  )}
                </View>
              );
            })
          )}
        </MnpCard>

        <View style={styles.actions}>
          <MnpButton
            title={t('dashboard.addCitizen')}
            onPress={() => navigation.navigate('NewSurvey')}
            icon={<Plus size={20} color={colors.onPrimary} />}
            style={styles.actionButton}
          />
          <MnpButton
            title={t('dashboard.searchCitizens')}
            variant="outline"
            onPress={() => navigation.navigate('Search')}
            icon={<Search size={20} color={colors.primary} />}
            style={styles.actionButton}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl + spacing.xxl + spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    width: '48%',
    minHeight: 116,
    marginBottom: 0,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statIcon: {
    width: controlSize.touchTarget,
    height: controlSize.touchTarget,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySurface,
  },
  statLabel: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.display,
    fontWeight: typography.fontWeight.extrabold,
  },
  activityCard: {
    marginBottom: spacing.md,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activityTitle: {
    flex: 1,
    marginBottom: spacing.sm,
  },
  directoryButton: {
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  directoryText: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  loading: {
    paddingVertical: spacing.lg,
  },
  emptyText: {
    paddingVertical: spacing.md,
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
  },
  citizenRow: {
    minHeight: controlSize.touchTarget + spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.divider,
  },
  recentIcon: {
    width: controlSize.touchTarget,
    height: controlSize.touchTarget,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySurface,
  },
  citizenInfo: {
    flex: 1,
  },
  citizenName: {
    color: colors.textPrimary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  citizenMeta: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xxs,
  },
  dateText: {
    color: colors.textSecondary,
    fontSize: typography.fontSize.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
});
