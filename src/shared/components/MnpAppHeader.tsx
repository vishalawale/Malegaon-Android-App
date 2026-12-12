
// import React from 'react';

// import {
//   View,
//   Text,
//   Image,
//   TouchableOpacity,
//   StyleSheet,
//   ImageSourcePropType,
//   StatusBar,
// } from 'react-native';
// import {SafeAreaView} from 'react-native-safe-area-context';
// import {Bell, MapPin} from 'lucide-react-native';

// export type MnpAppProps = {
//   logoSource?: ImageSourcePropType;

//   title?: string;
//   subtitle?: string;

//   fullName?: string;
//   municipalityName?: string;
//   assignedZone?: string;
//   ward?: string;
//   employeeId?: string;

//   gpsReady?: boolean;
//   hasNotification?: boolean;

//   onGpsPress?: () => void;
//   onNotificationPress?: () => void;
// };

// const HEADER_COLOR = '#1769AA';

// export const MnpAppHeader = ({
//   logoSource,
//   title,
//   subtitle,
//   fullName,
//   municipalityName,
//   assignedZone,
//   ward,
//   employeeId,
//   gpsReady = false,
//   hasNotification = false,
//   onGpsPress,
//   onNotificationPress,
// }: MnpAppProps) => {
//   return (
//     <>
//       {/* Status Bar */}
//       <StatusBar barStyle="light-content" />

//       {/* Status Bar Background */}
//       <View style={styles.statusBarBackground} />

//       {/* Main Header */}
//       <View style={styles.header}>
//         <View style={styles.headerContent}>

//           {/* Government Logo */}
//           {logoSource ? (
//             <View style={styles.logoContainer}>
//               <Image
//                 source={logoSource}
//                 style={styles.logo}
//                 resizeMode="contain"
//               />
//             </View>
//           ) : null}

//           {/* Title and Subtitle */}
//           {(title || subtitle) && (
//             <View style={styles.titleContainer}>
//               {title ? (
//                 <Text style={styles.headerTitle}>
//                   {title}
//                 </Text>
//               ) : null}

//               {subtitle ? (
//                 <Text style={styles.headerSubtitle}>
//                   {subtitle}
//                 </Text>
//               ) : null}
//             </View>
//           )}

//           {/* User and Municipality Info */}
//           {(fullName ||
//             municipalityName ||
//             assignedZone ||
//             ward ||
//             employeeId) && (
//             <View style={styles.userInfo}>

//               {fullName ? (
//                 <Text style={styles.greeting}>
//                   नमस्कार, {fullName}
//                 </Text>
//               ) : null}

//               {municipalityName ? (
//                 <Text style={styles.municipalityName}>
//                   {municipalityName}
//                 </Text>
//               ) : null}

//               {assignedZone ? (
//                 <Text style={styles.userDetails}>
//                   Assigned Zone: {assignedZone}
//                 </Text>
//               ) : null}

//               {ward || employeeId ? (
//                 <Text style={styles.userDetails}>
//                   {ward ? `Ward ${ward}` : ''}
//                   {ward && employeeId ? ' • ' : ''}
//                   {employeeId ? `ID: ${employeeId}` : ''}
//                 </Text>
//               ) : null}

//             </View>
//           )}

//           {/* GPS and Notification */}
//           {(onGpsPress || onNotificationPress) && (
//             <View style={styles.actionsContainer}>

//               {onGpsPress ? (
//                 <TouchableOpacity
//                   style={styles.gpsButton}
//                   onPress={onGpsPress}
//                   activeOpacity={0.7}>

//                   <MapPin
//                     size={18}
//                     color={gpsReady ? '#22C55E' : '#FFFFFF'}
//                   />

//                   <Text style={styles.gpsText}>
//                     {gpsReady ? 'GPS Ready' : 'GPS'}
//                   </Text>
//                 </TouchableOpacity>
//               ) : (
//                 <View />
//               )}

//               {onNotificationPress ? (
//                 <TouchableOpacity
//                   style={styles.notificationButton}
//                   onPress={onNotificationPress}
//                   activeOpacity={0.7}>

//                   <Bell size={22} color="#FFFFFF" />

//                   {hasNotification ? (
//                     <View style={styles.notificationDot} />
//                   ) : null}

//                 </TouchableOpacity>
//               ) : null}

//             </View>
//           )}

//         </View>
//       </View>
//     </>
//   );
// };

// const styles = StyleSheet.create({

//   // Status Bar Background
//   statusBarBackground: {
//     height: StatusBar.currentHeight ?? 0,
//     backgroundColor: HEADER_COLOR,
//   },

//   // Main Header
//   header: {
//     width: '100%',
//     backgroundColor: HEADER_COLOR,
//     paddingHorizontal: 18,
//     paddingTop: 20,
//     paddingBottom: 24,
//   },

//   headerContent: {
//     flexDirection: 'column',
//     alignItems: 'center',
//   },

//   logoContainer: {
//     width: 82,
//     height: 82,
//     backgroundColor: '#FFFFFF',
//     borderRadius: 18,
//     padding: 6,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginBottom: 12,
//     elevation: 4,
//     marginTop: 10,
//   },

//   logo: {
//     width: '100%',
//     height: '100%',
//   },

//   titleContainer: {
//     width: '100%',
//     alignItems: 'center',
//     marginBottom: 12,
//   },

//   headerTitle: {
//     fontSize: 21,
//     fontWeight: '800',
//     color: '#FFFFFF',
//     textAlign: 'center',
//   },

//   headerSubtitle: {
//     fontSize: 12,
//     color: '#DCEBFA',
//     marginTop: 6,
//     textAlign: 'center',
//   },

//   userInfo: {
//     width: '100%',
//     marginBottom: 16,
//   },

//   greeting: {
//     fontSize: 18,
//     fontWeight: '700',
//     color: '#FFFFFF',
//     marginBottom: 4,
//   },

//   municipalityName: {
//     fontSize: 15,
//     fontWeight: '600',
//     color: '#FFFFFF',
//     marginBottom: 8,
//   },

//   userDetails: {
//     fontSize: 13,
//     color: '#DCEBFA',
//     marginTop: 3,
//   },

//   actionsContainer: {
//     width: '100%',
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//   },

//   gpsButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: 'rgba(255,255,255,0.15)',
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 20,
//   },

//   gpsText: {
//     fontSize: 13,
//     color: '#FFFFFF',
//     marginLeft: 6,
//     fontWeight: '600',
//   },

//   notificationButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: 'rgba(255,255,255,0.15)',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },

//   notificationDot: {
//     position: 'absolute',
//     top: 7,
//     right: 7,
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: '#FACC15',
//   },
// });


import React from 'react';

import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  ImageSourcePropType,
  StatusBar,
} from 'react-native';

import {
  Bell,
  MapPin,
  ChevronLeft,
} from 'lucide-react-native';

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

  // New reusable header props
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightIcon?: React.ReactNode;
};

const HEADER_COLOR = '#203F91';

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
  return (
    <>
      {/* <StatusBar
        backgroundColor={HEADER_COLOR}
        barStyle="light-content"
      /> */}

      <View
        style={[
          styles.header,
          showBackButton && styles.pageHeader,
        ]}>

        {showBackButton ? (
          <>
            {/* Back Button */}
            <Pressable
              style={styles.backButton}
              onPress={onBackPress}
              hitSlop={8}>
              <ChevronLeft size={24} color="#FFFFFF" />
            </Pressable>

            {/* Title and Subtitle */}
            <View style={styles.pageTitleContainer}>
              {!!title && (
                <Text style={styles.pageTitle}>
                  {title}
                </Text>
              )}

              {!!subtitle && (
                <Text style={styles.pageSubtitle}>
                  {subtitle}
                </Text>
              )}
            </View>

            {/* Right Icon */}
            <View style={styles.rightIconContainer}>
              {rightIcon}
            </View>
          </>
        ) : (
          <>
            {/* Existing Header Layout */}
            <View style={styles.headerContent}>

              {logoSource ? (
                <View style={styles.logoContainer}>
                  <Image
                    source={logoSource}
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
              ) : null}

              {(title || subtitle) && (
                <View style={styles.titleContainer}>
                  {!!title && (
                    <Text style={styles.headerTitle}>
                      {title}
                    </Text>
                  )}

                  {!!subtitle && (
                    <Text style={styles.headerSubtitle}>
                      {subtitle}
                    </Text>
                  )}
                </View>
              )}

              {(fullName ||
                municipalityName ||
                assignedZone ||
                ward ||
                employeeId) && (
                <View style={styles.userInfo}>
                  {fullName ? (
                    <Text style={styles.greeting}>
                      नमस्कार, {fullName}
                    </Text>
                  ) : null}

                  {municipalityName ? (
                    <Text style={styles.municipalityName}>
                      {municipalityName}
                    </Text>
                  ) : null}

                  {assignedZone ? (
                    <Text style={styles.userDetails}>
                      Assigned Zone: {assignedZone}
                    </Text>
                  ) : null}

                  {ward || employeeId ? (
                    <Text style={styles.userDetails}>
                      {ward ? `Ward ${ward}` : ''}
                      {ward && employeeId ? ' • ' : ''}
                      {employeeId ? `ID: ${employeeId}` : ''}
                    </Text>
                  ) : null}
                </View>
              )}

              {(onGpsPress || onNotificationPress) && (
                <View style={styles.actionsContainer}>
                  {onGpsPress ? (
                    <Pressable
                      style={styles.gpsButton}
                      onPress={onGpsPress}>
                      <MapPin
                        size={18}
                        color={gpsReady ? '#22C55E' : '#FFFFFF'}
                      />
                      <Text style={styles.gpsText}>
                        {gpsReady ? 'GPS Ready' : 'GPS'}
                      </Text>
                    </Pressable>
                  ) : <View />}

                  {onNotificationPress ? (
                    <Pressable
                      style={styles.notificationButton}
                      onPress={onNotificationPress}>
                      <Bell size={22} color="#FFFFFF" />
                      {hasNotification && (
                        <View style={styles.notificationDot} />
                      )}
                    </Pressable>
                  ) : null}
                </View>
              )}
            </View>
          </>
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    width: '100%',
    backgroundColor: HEADER_COLOR,
    paddingHorizontal: 18,
    paddingVertical: 20,
  },

  // New common page header
  pageHeader: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  backButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  pageTitleContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  pageTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  pageSubtitle: {
    fontSize: 11,
    color: '#DBEAFE',
    marginTop: 3,
  },

  rightIconContainer: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Existing header styles
  headerContent: {
    flexDirection: 'column',
    alignItems: 'center',
  },

  logoContainer: {
    width: 82,
    height: 82,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    elevation: 4,
    marginTop: 10,
  },

  logo: {
    width: '100%',
    height: '100%',
  },

  // titleContainer: {
  //   width: '100%',
  //   alignItems: 'center',
  //   marginBottom: 12,
  // },

  titleContainer: {
  width: '100%',
  alignItems: 'center',
  marginBottom: 12,
  marginTop: 20,
},

  headerTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  headerSubtitle: {
    fontSize: 12,
    color: '#DCEBFA',
    marginTop: 6,
    textAlign: 'center',
  },

  userInfo: {
    width: '100%',
    marginBottom: 16,
  },

  greeting: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },

  municipalityName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },

  userDetails: {
    fontSize: 13,
    color: '#DCEBFA',
    marginTop: 3,
  },

  actionsContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  gpsText: {
    fontSize: 13,
    color: '#FFFFFF',
    marginLeft: 6,
    fontWeight: '600',
  },

  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FACC15',
  },
});
