import React from 'react';
import {View, Text, ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import {CheckCircle2, Clock3, IndianRupee, MapPin, Search, UserPlus, ClipboardCheck, Bell} from 'lucide-react-native';
import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpAppHeader} from '@shared/components/MnpAppHeader';
import {useAuthStore} from '@features/auth/store/useAuthStore';
import type {MainTabParamList} from '@app/navigation/types';
import {colors} from '@shared/theme';

type Nav = BottomTabNavigationProp<MainTabParamList>;

export const HomeScreen = () => {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore(state => state.user);
  const name = user?.fullName || 'Surveyor';

  return (
    <ScreenContainer>
      <MnpAppHeader
        logoSource={require('../../../assets/img/malegaon-logo.jpeg')}
        fullName={name}
        municipalityName="नगरपंचायत माळेगाव बु."
        assignedZone="Assigned Zone"
        ward="04"
        employeeId="EMP-409"
        gpsReady={false}
        hasNotification
        onGpsPress={() => {}}
        onNotificationPress={() => {}}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View style={styles.donut}>
              <Text style={styles.percent}>84%</Text>
              <Text style={styles.target}>TARGET</Text>
            </View>
            <View style={styles.progressInfo}>
              <Text style={styles.eyebrow}>WARD 04 SURVEY DRIVE</Text>
              <Text style={styles.progressNumber}>291 <Text style={styles.progressTotal}>/ 342 Plots</Text></Text>
              <Text style={styles.progressHint}>Fort Gate East • December 2026</Text>
              <View style={styles.pills}>
                <Text style={styles.verifiedPill}>✓ 257 Verified</Text>
                <Text style={styles.pendingPill}>• 34 Pending</Text>
              </View>
            </View>
          </View>
          <View style={styles.track}><View style={styles.fill}/></View>
        </View>

        <Text style={styles.sectionLabel}>FIELD OVERVIEW</Text>
        <View style={styles.kpiGrid}>
          <Kpi icon={<CheckCircle2 size={19} color="#2563EB"/>} value="18" label="Today's Surveys" note="+4 vs yesterday" noteColor="#047857"/>
          <Kpi icon={<Clock3 size={19} color="#C2410C"/>} value="34" label="Pending Visit" note="Revisit needed" noteColor="#C2410C"/>
          <Kpi icon={<IndianRupee size={19} color="#059669"/>} value="₹14.8L" label="Tax Assessed" note="78% paid" noteColor="#047857"/>
          <Kpi icon={<MapPin size={19} color="#C2410C"/>} value="289/292" label="Geo-tagged" note="99% GIS" noteColor="#047857"/>
        </View>

        <View style={styles.sectionHeadingRow}>
          <Text style={styles.sectionLabel}>QUICK FIELD ACTIONS</Text>
          <Text style={styles.smallMuted}>1-tap shortcuts</Text>
        </View>
        <View style={styles.actionsGrid}>
          <Action title="Register Citizen" subtitle="New household" primary icon={<UserPlus size={21} color="#FFFFFF"/>} onPress={() => navigation.navigate('NewSurvey')}/>
          <Action title="Lookup Citizen" subtitle="Search directory" icon={<Search size={21} color={colors.primary}/>} onPress={() => navigation.navigate('Search')}/>
          <Action title="Pending Queue" subtitle="Verify records" icon={<ClipboardCheck size={21} color="#C2410C"/>} onPress={() => navigation.navigate('Search')}/>
          <Action title="Ward Updates" subtitle="Field notices" icon={<Bell size={21} color={colors.primary}/>} onPress={() => navigation.navigate('Surveyor')}/>
        </View>

        <View style={styles.sectionHeadingRow}>
          <Text style={styles.sectionLabel}>WARD PROGRESS</Text>
          <Text style={styles.smallMuted}>Assigned area</Text>
        </View>
        <View style={styles.wardCard}>
          <View style={styles.wardHead}><Text style={styles.wardTitle}>Ward 04 • Your Assigned Zone</Text><Text style={styles.wardPercent}>84%</Text></View>
          <View style={styles.wardTrack}><View style={styles.wardFill}/></View>
          <Text style={styles.wardFoot}>291 / 342 plots surveyed</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const Kpi = ({icon, value, label, note, noteColor}: {icon: React.ReactNode; value: string; label: string; note: string; noteColor: string}) => (
  <View style={styles.kpiCard}><View style={styles.kpiIcon}>{icon}</View><Text style={styles.kpiValue}>{value}</Text><Text style={styles.kpiLabel}>{label}</Text><Text style={[styles.kpiNote,{color:noteColor}]}>{note}</Text></View>
);

const Action = ({title, subtitle, icon, primary, onPress}: {title: string; subtitle: string; icon: React.ReactNode; primary?: boolean; onPress: () => void}) => (
  <TouchableOpacity activeOpacity={0.82} onPress={onPress} style={[styles.actionCard, primary && styles.actionPrimary]}>
    <View style={[styles.actionIcon, primary && styles.actionIconPrimary]}>{icon}</View>
    <View style={styles.actionText}><Text style={[styles.actionTitle,primary && styles.actionTitlePrimary]}>{title}</Text><Text style={[styles.actionSubtitle,primary && styles.actionSubtitlePrimary]}>{subtitle}</Text></View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  content:{padding:16,paddingBottom:28},
  progressCard:{backgroundColor:'#0F172A',borderRadius:24,padding:16,marginBottom:20},
  progressTop:{flexDirection:'row',alignItems:'center',gap:14},
  donut:{width:86,height:86,borderRadius:43,borderWidth:7,borderColor:'#FBBF24',alignItems:'center',justifyContent:'center'},
  percent:{fontSize:19,fontWeight:'800',color:'#FFFFFF'},target:{fontSize:9,fontWeight:'700',color:'#BFDBFE',marginTop:1},
  progressInfo:{flex:1},eyebrow:{fontSize:9,fontWeight:'800',letterSpacing:0.6,color:'#FCD34D'},
  progressNumber:{fontSize:23,fontWeight:'800',color:'#FFFFFF',marginTop:3},progressTotal:{fontSize:11,fontWeight:'500',color:'#BFDBFE'},
  progressHint:{fontSize:10,color:'#DBEAFE',marginTop:3},pills:{flexDirection:'row',flexWrap:'wrap',gap:5,marginTop:8},
  verifiedPill:{fontSize:9,fontWeight:'700',color:'#A7F3D0',backgroundColor:'#064E3B',paddingHorizontal:7,paddingVertical:4,borderRadius:6},
  pendingPill:{fontSize:9,fontWeight:'700',color:'#FDE68A',backgroundColor:'#78350F',paddingHorizontal:7,paddingVertical:4,borderRadius:6},
  track:{height:5,backgroundColor:'#334155',borderRadius:9,overflow:'hidden',marginTop:14},fill:{width:'84%',height:'100%',backgroundColor:'#FBBF24',borderRadius:9},
  sectionLabel:{fontSize:11,fontWeight:'800',letterSpacing:0.7,color:'#64748B',marginBottom:10},
  kpiGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10,marginBottom:20},
  kpiCard:{width:'48%',backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E2E8F0',borderRadius:17,padding:12,minHeight:132},
  kpiIcon:{width:32,height:32,borderRadius:10,backgroundColor:'#EFF6FF',alignItems:'center',justifyContent:'center',marginBottom:9},
  kpiValue:{fontSize:20,fontWeight:'800',color:'#0F172A'},kpiLabel:{fontSize:11,fontWeight:'600',color:'#64748B',marginTop:3},kpiNote:{fontSize:10,fontWeight:'700',marginTop:7},
  sectionHeadingRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},smallMuted:{fontSize:10,color:'#94A3B8',marginBottom:10},
  actionsGrid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:10,marginBottom:20},
  actionCard:{width:'48%',minHeight:82,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E2E8F0',borderRadius:17,padding:11,flexDirection:'row',alignItems:'center',gap:9},
  actionPrimary:{backgroundColor:'#1E3A8A',borderColor:'#1E3A8A'},actionIcon:{width:34,height:34,borderRadius:11,backgroundColor:'#EFF6FF',alignItems:'center',justifyContent:'center'},actionIconPrimary:{backgroundColor:'rgba(255,255,255,0.16)'},
  actionText:{flex:1},actionTitle:{fontSize:11,fontWeight:'800',color:'#0F172A'},actionTitlePrimary:{color:'#FFFFFF'},actionSubtitle:{fontSize:9,color:'#64748B',marginTop:4},actionSubtitlePrimary:{color:'#BFDBFE'},
  wardCard:{backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E2E8F0',borderRadius:18,padding:15},wardHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},wardTitle:{fontSize:12,fontWeight:'700',color:'#0F172A'},wardPercent:{fontSize:13,fontWeight:'800',color:'#1D4ED8'},wardTrack:{height:7,backgroundColor:'#E2E8F0',borderRadius:8,overflow:'hidden',marginTop:12},wardFill:{width:'84%',height:'100%',backgroundColor:'#2563EB'},wardFoot:{fontSize:11,color:'#64748B',marginTop:9},
});
