import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet, ImageSourcePropType} from 'react-native';
import {Bell, MapPin} from 'lucide-react-native';

export type MnpAppProps = {
  logoSource?: ImageSourcePropType; title?: string; subtitle?: string; fullName?: string;
  municipalityName?: string; assignedZone?: string; ward?: string; employeeId?: string;
  gpsReady?: boolean; hasNotification?: boolean; onGpsPress?: () => void; onNotificationPress?: () => void;
};

export const MnpAppHeader = ({logoSource,title,subtitle,fullName,municipalityName,assignedZone,ward,employeeId,gpsReady=false,hasNotification=false,onGpsPress,onNotificationPress}: MnpAppProps) => (
  <View style={styles.header}>
    <View style={styles.logoMedallion}><Image source={logoSource || require('../../assets/img/malegaon-logo.jpeg')} style={styles.logo} resizeMode="contain"/></View>
    <View style={styles.info}>
      {fullName ? <Text style={styles.greeting}>नमस्कार, {fullName}</Text> : null}
      <Text style={styles.municipality}>{municipalityName || title || 'नगरपंचायत माळेगाव बु.'}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {(assignedZone || ward || employeeId) ? <Text style={styles.details}>{assignedZone ? `${assignedZone}: ` : ''}{ward ? `Ward ${ward}` : ''}{ward && employeeId ? ' • ' : ''}{employeeId ? `ID: ${employeeId}` : ''}</Text> : null}
    </View>
    <View style={styles.actions}>
      {onGpsPress ? <TouchableOpacity style={styles.gps} onPress={onGpsPress} activeOpacity={0.75}><MapPin size={14} color={gpsReady ? '#86EFAC' : '#FFFFFF'}/><Text style={styles.gpsText}>GPS</Text></TouchableOpacity> : null}
      {onNotificationPress ? <TouchableOpacity style={styles.bell} onPress={onNotificationPress} activeOpacity={0.75}><Bell size={18} color="#FFFFFF"/>{hasNotification ? <View style={styles.dot}/> : null}</TouchableOpacity> : null}
    </View>
  </View>
);

const styles=StyleSheet.create({
 header:{backgroundColor:'#1E3A8A',paddingHorizontal:14,paddingTop:12,paddingBottom:14,flexDirection:'row',alignItems:'center',gap:10},
 logoMedallion:{width:48,height:48,borderRadius:24,backgroundColor:'#FFFFFF',borderWidth:2,borderColor:'#FBBF24',padding:3,alignItems:'center',justifyContent:'center'},logo:{width:'100%',height:'100%',borderRadius:22},
 info:{flex:1,minWidth:0},greeting:{fontSize:10,fontWeight:'700',color:'#FCD34D',marginBottom:2},municipality:{fontSize:13,fontWeight:'800',color:'#FFFFFF'},subtitle:{fontSize:10,color:'#DBEAFE',marginTop:2},details:{fontSize:9.5,color:'#BFDBFE',marginTop:3},
 actions:{alignItems:'flex-end',gap:7},gps:{flexDirection:'row',alignItems:'center',gap:4,backgroundColor:'rgba(255,255,255,0.12)',borderWidth:1,borderColor:'rgba(255,255,255,0.18)',borderRadius:8,paddingHorizontal:7,paddingVertical:5},gpsText:{fontSize:9,fontWeight:'800',color:'#FFFFFF'},bell:{width:31,height:31,borderRadius:9,backgroundColor:'rgba(255,255,255,0.12)',alignItems:'center',justifyContent:'center'},dot:{position:'absolute',top:5,right:5,width:6,height:6,borderRadius:3,backgroundColor:'#EA580C',borderWidth:1,borderColor:'#1E3A8A'},
});
