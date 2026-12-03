
import React from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ImageSourcePropType,
} from 'react-native';

import {Bell, MapPin} from 'lucide-react-native';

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
}: MnpAppProps) => {
  return (
    <View style={styles.header}>
      <View style={styles.headerContent}>
        {/* Title and Subtitle */}
        {(title || subtitle) && (
          <View style={styles.titleContainer}>
            {title ? (
              <Text style={styles.headerTitle}>
                {title}
              </Text>
            ) : null}

            {subtitle ? (
              <Text style={styles.headerSubtitle}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        )}

        {/* Logo */}
        {logoSource ? (
  <View style={styles.logoContainer}>
    <Image
      source={logoSource}
      style={styles.logo}
      resizeMode="contain"
    />
  </View>
) : null}

        {/* User and Municipality Info */}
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

        {/* GPS and Notification */}
        {(onGpsPress || onNotificationPress) && (
          <View style={styles.actionsContainer}>
            {onGpsPress ? (
              <TouchableOpacity
                style={styles.gpsButton}
                onPress={onGpsPress}
                activeOpacity={0.7}>
                <MapPin
                  size={18}
                  color={gpsReady ? '#22C55E' : '#FFFFFF'}
                />

                <Text style={styles.gpsText}>
                  {gpsReady ? 'GPS Ready' : 'GPS'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}

            {onNotificationPress ? (
              <TouchableOpacity
                style={styles.notificationButton}
                onPress={onNotificationPress}
                activeOpacity={0.7}>
                <Bell size={22} color="#FFFFFF" />

                {hasNotification ? (
                  <View style={styles.notificationDot} />
                ) : null}
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#1769AA',
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },

  headerContent: {
    flexDirection: 'column',
  },

  titleContainer: {
    marginBottom: 12,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  headerSubtitle: {
    fontSize: 14,
    color: '#DCEBFA',
    marginTop: 4,
  },

  logoContainer: {
    width: 58,
    height: 58,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  logo: {
    width: '100%',
    height: '100%',
  },

  userInfo: {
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
