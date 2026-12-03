import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import {
  UserRound,
  Mail,
  ShieldCheck,
  Languages,
  Settings,
  LogOut,
  ChevronRight,
  Phone,
  BadgeCheck,
} from 'lucide-react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuthStore} from '@features/auth/store/useAuthStore';
import {MnpAppHeader} from '../../../shared/components/MnpAppHeader';
import { colors } from '@shared/theme/colors';
export const ProfileScreen = () => {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const handleLogout = async () => {
    await logout();
  };

  const userName = user?.fullName || 'Surveyor User';
  const userEmail = user?.email || 'surveyor@example.com';
  const userRole = user?.roles?.[0] || 'Surveyor';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <StatusBar barStyle="dark-content" />

    <MnpAppHeader
      title="माझे प्रोफाइल"
      subtitle="My Profile"
    />

    <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>


        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <UserRound size={38} color="#1E3A8A" />
          </View>

          <Text style={styles.userName}>{userName}</Text>

          <Text style={styles.userEmail}>{userEmail}</Text>

          <View style={styles.roleBadge}>
            <ShieldCheck size={14} color="#1E3A8A" />
            <Text style={styles.roleText}>{userRole}</Text>
          </View>
        </View>

        {/* Account Information */}
        <Text style={styles.sectionTitle}>Account Information</Text>

        <View style={styles.infoCard}>
          <InfoRow
            icon={<UserRound size={20} color="#1E3A8A" />}
            label="Full Name"
            value={userName}
          />

          <View style={styles.divider} />

          <InfoRow
            icon={<Mail size={20} color="#1E3A8A" />}
            label="Email Address"
            value={userEmail}
          />

          <View style={styles.divider} />

          <InfoRow
            icon={<BadgeCheck size={20} color="#1E3A8A" />}
            label="User Role"
            value={userRole}
          />
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>

        <View style={styles.infoCard}>
          <SettingRow
            icon={<Languages size={20} color="#1E3A8A" />}
            title="Language"
            subtitle="English"
          />

          <View style={styles.divider} />

          <SettingRow
            icon={<Settings size={20} color="#1E3A8A" />}
            title="App Settings"
            subtitle="Preferences and configuration"
          />
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          activeOpacity={0.85}
          onPress={handleLogout}>
          <LogOut size={20} color="#FFFFFF" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          Surveyor App G�� Version 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

/* Information Row */

type InfoRowProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
};

const InfoRow = ({icon, label, value}: InfoRowProps) => {
  return (
    <View style={styles.infoRow}>
      <View style={styles.rowIcon}>{icon}</View>

      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
};

/* Settings Row */

type SettingRowProps = {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
};

const SettingRow = ({icon, title, subtitle}: SettingRowProps) => {
  return (
    <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
      <View style={styles.rowIcon}>{icon}</View>

      <View style={styles.rowContent}>
        <Text style={styles.rowValue}>{title}</Text>
        <Text style={styles.rowLabel}>{subtitle}</Text>
      </View>

      <ChevronRight size={20} color="#94A3B8" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  header: {
    marginBottom: 22,
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E3A8A',
  },

  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 5,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 18,
    marginBottom: 25,
  },

  profileAvatar: {
    width: 82,
    height: 82,
    borderRadius: 28,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },

  userEmail: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 7,
    textAlign: 'center',
  },

  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 14,
  },

  roleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E3A8A',
    marginLeft: 6,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 15,
    marginBottom: 24,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },

  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  rowContent: {
    flex: 1,
  },

  rowLabel: {
    fontSize: 12,
    color: '#64748B',
  },

  rowValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: '#F8FAFC',
  },

  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },

  logoutButton: {
    height: 54,
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 10,
  },

  versionText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 18,
  },
  safeArea: {
  backgroundColor: colors.primary,
},
});
