import React from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';

import {
  Users,
  MapPin,
  Building2,
  Droplets,
  Plus,
  Search,
  ClipboardList,
  RefreshCw,
  ChevronRight,
} from 'lucide-react-native';

import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';

import {MnpCard} from '@shared/components/MnpCard';
import {useAuthStore} from '@features/auth/store/useAuthStore';
import type {MainTabParamList} from '@app/navigation/types';

type NavigationProp = BottomTabNavigationProp<MainTabParamList>;

// ==================================================
// TODO: WARD-WISE SURVEY PROGRESS
// 1. Replace static ward data with API integration.
// 2. Fetch completed and total survey counts dynamically.
// 3. Calculate ward-wise progress percentage.
// 4. Highlight the logged-in surveyor's assigned ward.
// ==================================================

const wardProgress = [
  {
    id: '01',
    title: 'Ward 01 • Shivaji Chowk',
    completed: 148,
    total: 160,
    percent: 92,
    color: '#10B981',
  },
  {
    id: '02',
    title: 'Ward 02 • Fort Gate',
    completed: 132,
    total: 150,
    percent: 88,
    color: '#2563EB',
  },
  {
    id: '03',
    title: 'Ward 03 • Market Yard',
    completed: 111,
    total: 150,
    percent: 74,
    color: '#F59E0B',
  },
  {
    id: '04',
    title: 'Ward 04 • Your Assigned Zone',
    completed: 292,
    total: 342,
    percent: 85,
    color: '#C65312',
    assigned: true,
  },
  {
    id: '05',
    title: 'Ward 05 • Station Road',
    completed: 99,
    total: 150,
    percent: 66,
    color: '#6366F1',
  },
];

const recentActivities = [
  {
    id: '1',
    title: 'Verified Rajendra Vitthalao Pawar',
    reference: 'MNP-2026-0412 • Ward 04',
    time: '10:45 AM',
    status: 'verified',
  },
  {
    id: '2',
    title: 'Logged Sunita Dattatray Jadhav',
    reference: 'MNP-2026-0413 • Ward 04',
    time: '09:30 AM',
    status: 'pending',
  },
  {
    id: '3',
    title: 'Verified Mahesh Tukaram Kulkarni',
    reference: 'MNP-2026-0414 • Ward 02',
    time: 'Yesterday',
    status: 'verified',
  },
];

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const user = useAuthStore(state => state.user);

  const userName = user?.fullName || 'R. K. Deshmukh';

  const handleRegisterCitizen = () => {
    navigation.navigate('NewSurvey');
  };

  const handleLookupCitizen = () => {
    navigation.navigate('Search');
  };

  const handleFullDirectory = () => {
    navigation.navigate('Search');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* One continuous scroll area: sections 3 -> 1 -> 2 */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* COMMON SURVEYOR HEADER */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Image
              source={require('../../../assets/img/malegaon-logo.jpeg')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.greeting}>नमस्कार, {userName}</Text>
            <Text style={styles.municipalityName}>
              नगरपंचायत माळेगाव बु.
            </Text>
            <Text style={styles.assignedDetails}>
              Assigned Zone: <Text style={styles.headerStrong}>Ward 04</Text>
              {' • '}ID: EMP-409
            </Text>
          </View>

          {/* ================================================== */}
          {/* TODO: LOCATION / GPS FUNCTIONALITY */}
          {/* Implement device location permission and GPS tracking. */}
          {/* Fetch current latitude and longitude. */}
          {/* Display current location or open map screen. */}
          {/* ================================================== */}

          {/* ================================================== */}
          {/* TODO: NOTIFICATION FUNCTIONALITY */}
          {/* Implement notification screen navigation. */}
          {/* Fetch notifications from API. */}
          {/* Display unread notification count and read status. */}
          {/* ================================================== */}

          {/* <View style={styles.headerActions}> */}
            {/* TODO: Implement GPS Location functionality */}
            {/* <View style={styles.gpsBadge}>
              <View style={styles.gpsDot} />
              <Text style={styles.gpsText}>GPS</Text>
            </View> */}

            {/* TODO: Implement Notification functionality */}
            {/* <TouchableOpacity
              activeOpacity={0.8}
              style={styles.notificationButton}
              onPress={() => {}}>
              <Bell size={19} color="#FFFFFF" />
              <View style={styles.notificationDot} />
            </TouchableOpacity> */}
          {/* </View> */}
        </View>

        <View style={styles.content}>

          {/* ================================================== */}
          {/* SECTION 3 - SURVEY PROGRESS, STATISTICS, QUICK ACTIONS */}
          {/* ================================================== */}

          {/* <View style={styles.progressCard}>
            <View style={styles.circularProgress}>
              <View style={styles.progressInner}>
                <Text style={styles.progressPercentage}>85.4%</Text>
                <Text style={styles.progressTarget}>TARGET</Text>
              </View>
            </View>

            <View style={styles.progressDetails}>
              <View style={styles.progressHeadingRow}>
                <Text style={styles.progressHeading}>WARD 04 SURVEY DRIVE</Text>
                <Text style={styles.progressDate}>Dec 2026</Text>
              </View>

              <View style={styles.plotCountRow}>
                <Text style={styles.plotCount}>292</Text>
                <Text style={styles.plotTotal}> / 342 Plots</Text>
              </View>

              <Text style={styles.progressDescription}>
                50 properties remaining in Fort Gate East
              </Text>

              <View style={styles.progressBadges}>
                <View style={styles.verifiedSmallBadge}>
                  <CheckCircle2 size={11} color="#D1FAE5" />
                  <Text style={styles.verifiedSmallText}>258 Verified</Text>
                </View>

                <View style={styles.pendingSmallBadge}>
                  <Clock3 size={11} color="#FDE68A" />
                  <Text style={styles.pendingSmallText}>34 Pending</Text>
                </View>
              </View>
            </View>
          </View> */}

          {/* STATISTICS */}
          <View style={styles.statsGrid}>
            <MnpCard style={styles.statCard}>
              <View style={styles.statTopRow}>
                <View style={styles.statIconBlue}>
                  <Users size={24} color="#2563EB" />
                </View>
                <View style={styles.positiveBadge}>
                  <Text style={styles.positiveText}>Total Citizens</Text>
                </View>
              </View>
              <Text style={styles.statValue}>18</Text>
              <Text style={styles.statLabel}>Citizens</Text>
              <View style={styles.statTrack}>
                <View style={styles.pendingTrackFill} />
              </View>
              {/* <View style={styles.miniBars}>
                {[25, 45, 38, 65, 90].map((height, index) => (
                  <View key={index} style={[styles.miniBar, {height}]} />
                ))}
              </View> */}
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statTopRow}>
                <View style={styles.statIconOrange}>
                  <MapPin size={24} color="#2563EB" />
                </View>
                <View style={styles.warningBadge}>
                  <Text style={styles.warningText}>Total Ward</Text>
                </View>
              </View>
              <Text style={styles.statValue}>34</Text>
              <Text style={styles.statLabel}>Wards</Text>
              <View style={styles.statTrack}>
                <View style={styles.pendingTrackFill} />
              </View>
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statTopRow}>
                <View style={styles.statIconGreen}>
                 <Building2 size={24} color="#2563EB" />
                </View>
                <View style={styles.greenBadge}>
                  <Text style={styles.greenText}>Total Properties</Text>
                </View>
              </View>
              <Text style={styles.statValue}>₹14.8L</Text>
              <Text style={styles.statLabel}>Properties</Text>
              <View style={styles.statTrack}>
                <View style={styles.taxTrackFill} />
              </View>
            </MnpCard>

            <MnpCard style={styles.statCard}>
              <View style={styles.statTopRow}>
                <View style={styles.statIconOrange}>
               <Droplets size={24} color="#0891B2" />
                </View>
                <View style={styles.warningBadge}>
                  <Text style={styles.warningText}> Total Water Connection</Text>
                </View>
              </View>
              <View style={styles.geoValueRow}>
                <Text style={styles.statValue}>289</Text>
                <Text style={styles.geoTotal}>/292</Text>
              </View>
              <Text style={styles.statLabel}>Water Connetions</Text>
              <View style={styles.statTrack}>
                <View style={styles.gisTrackFill} />
              </View>
            </MnpCard>
          </View>

          {/* ================================================== */}
          {/* TODO: QUICK FIELD ACTIONS */}
          {/* 1. Verify Register Citizen navigation. */}
          {/* 2. Verify Lookup Citizen navigation. */}
          {/* 3. Ensure both actions open the correct screens. */}
          {/* 4. Add additional field shortcuts if required. */}
          {/* ================================================== */}

          {/* QUICK FIELD ACTIONS */}
          {/* <View style={styles.quickSection}>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionTitle}>QUICK FIELD ACTIONS</Text>
              <Text style={styles.sectionSubtitle}>1-Tap Shortcuts</Text>
            </View>

            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.registerAction}
                onPress={handleRegisterCitizen}>
                <View style={styles.registerIcon}>
                  <Plus size={25} color="#FFFFFF" />
                </View>
                <View style={styles.actionInfo}>
                  <Text style={styles.registerTitle}>
                    Register{'\n'}Citizen
                  </Text>
                  <Text style={styles.registerSubtitle}>New household</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.lookupAction}
                onPress={handleLookupCitizen}>
                <View style={styles.lookupIcon}>
                  <Search size={23} color="#244B91" />
                </View>
                <View style={styles.actionInfo}>
                  <Text style={styles.lookupTitle}>
                    Lookup{'\n'}Citizen
                  </Text>
                  <Text style={styles.lookupSubtitle}>Search directory</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View> */}

          {/* ================================================== */}
          {/* SECTION 1 - PENDING QUEUE AND SYNC DATA */}
          {/* ================================================== */}
{/* 
          <View style={styles.utilityRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.utilityCard}
              onPress={handleLookupCitizen}>
              <View style={styles.utilityIconOrange}>
                <ClipboardList size={20} color="#D97706" />
              </View>
              <View style={styles.utilityTextWrap}>
                <Text style={styles.utilityTitle}>Pending</Text>
                <Text style={styles.utilityTitle}>Queue</Text>
                <Text style={styles.utilitySubtitle}>Verify records</Text>
              </View>
              <ChevronRight size={16} color="#94A3B8" />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.utilityCard}
              onPress={() => {}}>
              <View style={styles.utilityIconGreen}>
                <RefreshCw size={20} color="#059669" />
              </View>
              <View style={styles.utilityTextWrap}>
                <Text style={styles.utilityTitle}>Sync Data</Text>
                <Text style={styles.utilitySubtitle}>Just now</Text>
              </View>
              <ChevronRight size={16} color="#94A3B8" />
            </TouchableOpacity>
          </View> */}

          {/* ================================================== */}
          {/* SECTION 2 - WARD-WISE SURVEY PROGRESS */}
          {/* ================================================== */}

          {/* ================================================== */}
          {/* TODO: WARD-WISE SURVEY PROGRESS UI */}
          {/* 1. Connect ward progress API. */}
          {/* 2. Display dynamic completed and total surveys. */}
          {/* 3. Calculate progress percentage automatically. */}
          {/* 4. Highlight the assigned surveyor ward. */}
          {/* 5. Replace hard-coded ward data with API response. */}
          {/* ================================================== */}

          {/* <MnpCard style={styles.wardCard}>
            <View style={styles.wardHeader}>
              <View style={styles.wardHeaderText}>
                <Text style={styles.wardTitle}>Ward-Wise Survey Progress</Text>
                <Text style={styles.wardSubtitle}>
                  Nagar Panchayat Malegaon Bk. • Live Comparison
                </Text>
              </View>
              <View style={styles.wardCountBadge}>
                <Text style={styles.wardCountText}>5 Wards</Text>
              </View>
            </View>

            {wardProgress.map(ward => (
              <View
                key={ward.id}
                style={[
                  styles.wardItem,
                  ward.assigned && styles.assignedWardItem,
                ]}>
                <View style={styles.wardItemTop}>
                  <Text
                    style={[
                      styles.wardName,
                      ward.assigned && styles.assignedWardName,
                    ]}>
                    {ward.title}
                  </Text>
                  <Text style={styles.wardNumbers}>
                    {ward.completed}/{ward.total}
                    <Text style={styles.wardPercent}>  {ward.percent}%</Text>
                  </Text>
                </View>
                <View style={styles.wardTrack}>
                  <View
                    style={[
                      styles.wardTrackFill,
                      {
                        width: `${ward.percent}%`,
                        backgroundColor: ward.color,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}
          </MnpCard> */}

          {/* RECENT FIELD ACTIVITY */}
          <MnpCard style={styles.activityCard}>
            <View style={styles.activityHeader}>
              <Text style={styles.activityTitle}>Recent Citizens</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleFullDirectory}
                style={styles.directoryButton}>
                <Text style={styles.directoryText}>Full Directory</Text>
                <Text style={styles.directoryArrow}>→</Text>
              </TouchableOpacity>
            </View>

            {recentActivities.map(activity => (
              <View key={activity.id} style={styles.activityItem}>
                <View
                  style={[
                    styles.activityDot,
                    activity.status === 'verified'
                      ? styles.activityVerified
                      : styles.activityPending,
                  ]}
                />
                <View style={styles.activityInfo}>
                  <Text style={styles.activityName}>{activity.title}</Text>
                  <Text style={styles.activityReference}>
                    {activity.reference}
                  </Text>
                </View>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
            ))}
          </MnpCard>

        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  /* HEADER */
  header: {
    backgroundColor: '#203F91',
    minHeight: 120,
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#D4AF37',
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{translateY: 8}],
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 25,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 10,
    marginRight: 5,
    transform: [{translateY: 8}],
  },
  headercontent: {
    marginTop: 30,
  },
  greeting: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FDE68A',
    marginBottom: 4,
  },
  municipalityName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 3,
  },
  assignedDetails: {
    fontSize: 9,
    color: '#DCE6FF',
    lineHeight: 14,
  },
  headerStrong: {
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerActions: {
    alignItems: 'center',
    gap: 9,
    transform: [{translateY: 8}],
  },
  gpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16,185,129,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(110,231,183,0.4)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 9,
  },
  gpsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
  },
  gpsText: {
    color: '#D1FAE5',
    fontSize: 10,
    fontWeight: '700',
  },
  notificationButton: {
    width: 36,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F97316',
    top: 6,
    right: 7,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },

  /* CONTENT */
  content: {
    paddingHorizontal: 14,
    paddingTop: 13,
    gap: 14,
  },

  /* PROGRESS CARD */
  progressCard: {
    minHeight: 139,
    backgroundColor: '#244B91',
    borderRadius: 23,
    paddingHorizontal: 13,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
  },
  circularProgress: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 7,
    borderColor: '#405A91',
    borderTopColor: '#FBBF24',
    borderRightColor: '#FBBF24',
    borderBottomColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    transform: [{rotate: '15deg'}],
  },
  progressInner: {
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{rotate: '-15deg'}],
  },
  progressPercentage: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  progressTarget: {
    color: '#DCE6FF',
    fontSize: 8,
    fontWeight: '700',
    marginTop: 2,
  },
  progressDetails: {
    flex: 1,
  },
  progressHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  progressHeading: {
    color: '#FDE68A',
    fontSize: 9,
    fontWeight: '800',
    flexShrink: 1,
  },
  progressDate: {
    color: '#DCE6FF',
    fontSize: 9,
    marginLeft: 4,
  },
  plotCountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  plotCount: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '900',
  },
  plotTotal: {
    color: '#DCE6FF',
    fontSize: 12,
  },
  progressDescription: {
    color: '#E2E8F0',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 2,
  },
  progressBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 7,
  },
  verifiedSmallBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(16,185,129,0.24)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  verifiedSmallText: {
    color: '#D1FAE5',
    fontSize: 9,
    fontWeight: '700',
  },
  pendingSmallBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(245,158,11,0.22)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
  },
  pendingSmallText: {
    color: '#FDE68A',
    fontSize: 9,
    fontWeight: '700',
  },

  /* STATISTICS */
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  statCard: {
    width: '48.5%',
    height: 130,
    padding: 12,
    marginBottom: 0,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  statTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
  },
  statIconBlue: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconOrange: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconGreen: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  positiveBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  positiveText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#047857',
  },
  warningBadge: {
    backgroundColor: '#FFFBEB',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  warningText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#B45309',
  },
  greenBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  greenText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#047857',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#172B4D',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 3,
  },
  miniBars: {
    height: 17,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    marginTop: 'auto',
  },
  miniBar: {
    flex: 1,
    backgroundColor: '#BFDBFE',
    borderRadius: 3,
  },
  statTrack: {
    height: 6,
    backgroundColor: '#EDF1F5',
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 'auto',
  },
  pendingTrackFill: {
    width: '24%',
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 10,
  },
  taxTrackFill: {
    width: '78%',
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 10,
  },
  gisTrackFill: {
    width: '99%',
    height: '100%',
    backgroundColor: '#C65312',
    borderRadius: 10,
  },
  geoValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  geoTotal: {
    fontSize: 11,
    color: '#64748B',
    marginLeft: 3,
  },

  /* QUICK ACTIONS */
  quickSection: {
    marginBottom: 0,
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#64748B',
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontSize: 10,
    color: '#94A3B8',
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  registerAction: {
    flex: 1,
    minHeight: 72,
    backgroundColor: '#244BCA',
    borderRadius: 16,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  registerIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lookupAction: {
    flex: 1,
    minHeight: 72,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
  },
  lookupIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionInfo: {
    flex: 1,
    marginLeft: 9,
  },
  registerTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 14,
  },
  registerSubtitle: {
    fontSize: 9,
    color: '#DCE6FF',
    marginTop: 3,
  },
  lookupTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#172B4D',
    lineHeight: 14,
  },
  lookupSubtitle: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 3,
  },

  /* PENDING QUEUE + SYNC */
  utilityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  utilityCard: {
    flex: 1,
    minHeight: 76,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 1,
  },
  utilityIconOrange: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityIconGreen: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilityTextWrap: {
    flex: 1,
    marginLeft: 8,
  },
  utilityTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#172B4D',
    lineHeight: 15,
  },
  utilitySubtitle: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 3,
  },

  /* WARD-WISE PROGRESS */
  wardCard: {
    padding: 14,
    marginBottom: 0,
    borderRadius: 19,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  wardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  wardHeaderText: {
    flex: 1,
    marginRight: 6,
  },
  wardTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#172B4D',
  },
  wardSubtitle: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 3,
  },
  wardCountBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  wardCountText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#3159A5',
  },
  wardItem: {
    paddingHorizontal: 1,
    paddingVertical: 7,
    marginBottom: 2,
  },
  assignedWardItem: {
    backgroundColor: '#FFFBF5',
    borderWidth: 1,
    borderColor: '#F3D9B5',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 9,
    marginTop: 1,
    marginBottom: 4,
  },
  wardItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 5,
  },
  wardName: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    color: '#334155',
  },
  assignedWardName: {
    color: '#92400E',
  },
  wardNumbers: {
    fontSize: 9,
    color: '#64748B',
  },
  wardPercent: {
    fontSize: 10,
    fontWeight: '900',
    color: '#172B4D',
  },
  wardTrack: {
    height: 7,
    backgroundColor: '#EDF1F5',
    borderRadius: 10,
    overflow: 'hidden',
  },
  wardTrackFill: {
    height: '100%',
    borderRadius: 10,
  },

  /* RECENT ACTIVITY */
  activityCard: {
    padding: 14,
    marginBottom: 0,
    borderRadius: 19,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  activityTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#172B4D',
  },
  directoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  directoryText: {
    fontSize: 10,
    color: '#3159A5',
    fontWeight: '700',
  },
  directoryArrow: {
    color: '#3159A5',
    fontSize: 14,
    fontWeight: '700',
  },
  activityItem: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  activityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  activityVerified: {
    backgroundColor: '#10B981',
  },
  activityPending: {
    backgroundColor: '#F59E0B',
  },
  activityInfo: {
    flex: 1,
  },
  activityName: {
    fontSize: 10,
    fontWeight: '700',
    color: '#172B4D',
  },
  activityReference: {
    fontSize: 8,
    color: '#64748B',
    marginTop: 4,
  },
  activityTime: {
    fontSize: 9,
    color: '#94A3B8',
    marginLeft: 5,
  },
});