import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {LogOut, Users, FileText, CreditCard, Bell} from 'lucide-react-native';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpAppHeader} from '@shared/components/MnpAppHeader';
import {MnpCard} from '@shared/components/MnpCard';
import {MnpSectionTitle} from '@shared/components/MnpSectionTitle';
import {MnpButton} from '@shared/components/MnpButton';

import {colors, spacing, radius} from '@shared/theme';
import {useAuthStore} from '@features/auth/store/useAuthStore';

export const HomeScreen = () => {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const userName = user?.fullName || 'Surveyor';
  const userRole = user?.roles?.[0] || 'Surveyor';

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <MnpAppHeader
          title="Citizen Services"
          subtitle="Surveyor Dashboard"
          // showBackButton
        />

        <View style={styles.content}>

          {/* Welcome Card */}
          <MnpCard style={styles.welcomeCard}>
            <Text style={styles.welcomeText}>
              Welcome back,
            </Text>

            <Text style={styles.userName}>
              {userName}
            </Text>

            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>
                {userRole}
              </Text>
            </View>

            <Text style={styles.welcomeDescription}>
              Manage citizen information and access
              your assigned services.
            </Text>
          </MnpCard>

          {/* Dashboard */}
          <MnpSectionTitle
            title="Dashboard"
            subtitle="Quick overview of your services"
          />

          <View style={styles.cardGrid}>

            <MnpCard style={styles.dashboardCard}>
              <View style={styles.iconContainer}>
                <Users size={24} color={colors.primary} />
              </View>

              <Text style={styles.cardTitle}>
                Citizens
              </Text>

              <Text style={styles.cardDescription}>
                Citizen information management
              </Text>
            </MnpCard>

            <MnpCard style={styles.dashboardCard}>
              <View style={styles.iconContainer}>
                <FileText size={24} color={colors.primary} />
              </View>

              <Text style={styles.cardTitle}>
                Survey
              </Text>

              <Text style={styles.cardDescription}>
                Survey-related information
              </Text>
            </MnpCard>

            <MnpCard style={styles.dashboardCard}>
              <View style={styles.iconContainer}>
                <CreditCard size={24} color={colors.primary} />
              </View>

              <Text style={styles.cardTitle}>
                Payments
              </Text>

              <Text style={styles.cardDescription}>
                Payment service information
              </Text>
            </MnpCard>

            <MnpCard style={styles.dashboardCard}>
              <View style={styles.iconContainer}>
                <Bell size={24} color={colors.primary} />
              </View>

              <Text style={styles.cardTitle}>
                Notifications
              </Text>

              <Text style={styles.cardDescription}>
                Important updates and notices
              </Text>
            </MnpCard>

          </View>

          {/* Account */}
          <MnpSectionTitle
            title="Account"
            subtitle="Manage your login session"
          />

          <MnpCard style={styles.accountCard}>
            <Text style={styles.accountEmail}>
              {user?.email || ''}
            </Text>

            <Text style={styles.accountDescription}>
              You are currently logged in.
            </Text>

            <MnpButton
              title="Logout"
              variant="outline"
              onPress={logout}
            />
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

  welcomeCard: {
    marginBottom: spacing.xl,
    backgroundColor: colors.surface,
  },

  welcomeText: {
    fontSize: 15,
    color: colors.textSecondary,
  },

  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginTop: spacing.xs,
  },

  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.md,
  },

  roleText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },

  welcomeDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
    marginTop: spacing.md,
  },

  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },

  dashboardCard: {
    width: '48%',
    minHeight: 150,
    marginBottom: spacing.md,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  cardDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: spacing.xs,
  },

  accountCard: {
    marginBottom: spacing.lg,
  },

  accountEmail: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  accountDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
});