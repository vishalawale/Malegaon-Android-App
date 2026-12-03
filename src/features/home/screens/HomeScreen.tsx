import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import {
  Users,
  UserPlus,
  Search,
  ClipboardList,
  CheckCircle,
  Clock,
  MapPin,
  ArrowRight,
} from 'lucide-react-native';

import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpAppHeader} from '@shared/components/MnpAppHeader';
import {MnpCard} from '@shared/components/MnpCard';
import {MnpSectionTitle} from '@shared/components/MnpSectionTitle';

import {colors, spacing, radius} from '@shared/theme';
import {useAuthStore} from '@features/auth/store/useAuthStore';

import type {MainTabParamList} from '@app/navigation/types';

type NavigationProp =
  BottomTabNavigationProp<MainTabParamList>;

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();

  const user = useAuthStore(state => state.user);

  const userName = user?.fullName || 'Surveyor';

  return (
    <ScreenContainer>
       <MnpAppHeader
  logoSource={require('../../../assets/img/malegaon-logo.jpeg')}
  fullName={user?.fullName || ''}
  municipalityName="नगरपंचायत माळेगाव बु."
  assignedZone="Malegaon"
  ward="04"
  employeeId="EMP-409"
  gpsReady={false}
  hasNotification={true}
  onGpsPress={() => {
    // GPS functionality इथे connect कर
  }}
  onNotificationPress={() => {
    // Notification screen इथे open कर
  }}
/>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        {/* Header */}
       

        <View style={styles.content}>

          {/* Greeting */}
          <View style={styles.greetingContainer}>
            <Text style={styles.greetingText}>
              नमस्कार,
            </Text>

            <Text style={styles.userName}>
              {userName}
            </Text>

            <Text style={styles.greetingDescription}>
              आजच्या सर्वेक्षणाची माहिती येथे पहा.
            </Text>
          </View>

          {/* Survey Progress */}
          <MnpCard style={styles.progressCard}>
            <View style={styles.progressHeader}>
              <View>
                <Text style={styles.progressTitle}>
                  Survey Progress
                </Text>

                <Text style={styles.progressSubtitle}>
                  तुमच्या सर्वेक्षणाची प्रगती
                </Text>
              </View>

              <View style={styles.progressIcon}>
                <ClipboardList
                  size={25}
                  color={colors.primary}
                />
              </View>
            </View>

            <View style={styles.progressNumbers}>
              <Text style={styles.progressValue}>
                65%
              </Text>

              <Text style={styles.progressTotal}>
                650 / 1000 Citizens
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View style={styles.progressFill} />
            </View>

            <Text style={styles.progressFooter}>
              सर्वेक्षण पूर्ण करण्यासाठी पुढे सुरू ठेवा.
            </Text>
          </MnpCard>

          {/* Statistics */}
          <MnpSectionTitle
            title="Overview"
            subtitle="आजच्या सर्वेक्षणाचा आढावा"
          />

          <View style={styles.statsGrid}>
            <MnpCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <Users
                  size={22}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.statValue}>
                650
              </Text>

              <Text style={styles.statLabel}>
                Total Citizens
              </Text>
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <CheckCircle
                  size={22}
                  color={colors.success}
                />
              </View>

              <Text style={styles.statValue}>
                420
              </Text>

              <Text style={styles.statLabel}>
                Completed
              </Text>
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <Clock
                  size={22}
                  color={colors.accentGold}
                />
              </View>

              <Text style={styles.statValue}>
                230
              </Text>

              <Text style={styles.statLabel}>
                Pending
              </Text>
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statIcon}>
                <MapPin
                  size={22}
                  color={colors.primary}
                />
              </View>

              <Text style={styles.statValue}>
                05
              </Text>

              <Text style={styles.statLabel}>
                Assigned Wards
              </Text>
            </MnpCard>
          </View>

          {/* Quick Actions */}
          <MnpSectionTitle
            title="Quick Actions"
            subtitle="महत्त्वाच्या सुविधा"
          />

          <View style={styles.actionsContainer}>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('Search')}
            >
              <MnpCard style={styles.actionCard}>
                <View style={styles.actionIcon}>
                  <Search
                    size={24}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>
                    Search Citizen
                  </Text>

                  <Text style={styles.actionDescription}>
                    नागरिकाची माहिती शोधा
                  </Text>
                </View>

                <ArrowRight
                  size={20}
                  color={colors.textSecondary}
                />
              </MnpCard>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('NewSurvey')}
            >
              <MnpCard style={styles.actionCard}>
                <View style={styles.actionIcon}>
                  <UserPlus
                    size={24}
                    color={colors.primary}
                  />
                </View>

                <View style={styles.actionTextContainer}>
                  <Text style={styles.actionTitle}>
                    Add New Citizen
                  </Text>

                  <Text style={styles.actionDescription}>
                    नवीन नागरिकाची नोंद करा
                  </Text>
                </View>

                <ArrowRight
                  size={20}
                  color={colors.textSecondary}
                />
              </MnpCard>
            </TouchableOpacity>

          </View>

          {/* Ward Progress */}
          <MnpSectionTitle
            title="Ward Progress"
            subtitle="प्रभागानुसार सर्वेक्षण"
          />

          <MnpCard style={styles.wardCard}>
            <View style={styles.wardRow}>
              <Text style={styles.wardName}>
                Ward No. 01
              </Text>

              <Text style={styles.wardPercentage}>
                75%
              </Text>
            </View>

            <View style={styles.wardTrack}>
              <View style={styles.wardFill} />
            </View>

            <View style={styles.wardFooter}>
              <Text style={styles.wardFooterText}>
                150 / 200 Citizens
              </Text>

              <Text style={styles.wardStatus}>
                In Progress
              </Text>
            </View>
          </MnpCard>

        </View>
      </ScrollView>
     </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xl,
  },

  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },

  greetingContainer: {
    marginBottom: spacing.lg,
  },

  greetingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },

  userName: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.xs,
  },

  greetingDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },

  progressCard: {
    backgroundColor: colors.surface,
    marginBottom: spacing.xl,
  },

  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  progressTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  progressSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  progressIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },

  progressValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
  },

  progressTotal: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  progressTrack: {
    height: 9,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
  },

  progressFill: {
    width: '65%',
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },

  progressFooter: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },

  statCard: {
    width: '48%',
    minHeight: 135,
    marginBottom: spacing.md,
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  actionsContainer: {
    marginBottom: spacing.xl,
  },

  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionTextContainer: {
    flex: 1,
    marginLeft: spacing.md,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  actionDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },

  wardCard: {
    marginBottom: spacing.lg,
  },

  wardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  wardName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  wardPercentage: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },

  wardTrack: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
  },

  wardFill: {
    width: '75%',
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },

  wardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },

  wardFooterText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  wardStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
  },
});