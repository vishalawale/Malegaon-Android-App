
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';

import {useRoute, RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '@app/navigation/types';

import {ScreenContainer} from '@shared/components/ScreenContainer';
import {MnpAppHeader} from '../../../shared/components/MnpAppHeader';
import {citizenApi} from '../service/citizenApi';
type CitizenDetailRouteProp = RouteProp<
  RootStackParamList,
  'CitizenDetail'
>;

export const CitizenDetailScreen = () => {
  const route = useRoute<CitizenDetailRouteProp>();

  // Search list madhun select kelela citizen
  const citizen = route.params.citizen as any;

  const name =
    citizen.name ?? citizen.Name ?? citizen.fullName ?? '-';

  const mobile =
    citizen.mobile ??
    citizen.Mobile ??
    citizen.mobileNumber ??
    '-';

  const email =
    citizen.email ?? citizen.Email ?? '-';

//   const address =
//     citizen.address ?? citizen.Address ?? '-';
const [address, setAddress] = useState('-');

useEffect(() => {
  const fetchAddress = async () => {
    try {
      const addresses = await citizenApi.getAddresses();

      console.log('Addresses:', addresses);

      const matchedAddress = addresses.find((item: any) => {
        const id =
          item.id ??
          item.Id ??
          item.addressId ??
          item.AddressId;

        return Number(id) === Number(citizen.addressId);
      });

      console.log('Matched Address:', matchedAddress);

      if (matchedAddress) {
        const name =
          matchedAddress.addressName ??
          matchedAddress.AddressName ??
          matchedAddress.name ??
          matchedAddress.Name ??
          matchedAddress.address ??
          matchedAddress.Address ??
          '-';

        setAddress(String(name));
      }
    } catch (error) {
      console.log('Address Error:', error);
    }
  };

  fetchAddress();
}, [citizen.addressId]);
  const wardId =
    citizen.wardId ?? citizen.WardId ?? '-';

  const citizenId =
    citizen.id ?? citizen.userId ?? citizen.Id ?? '-';

  return (
    <ScreenContainer>
      <StatusBar barStyle="light-content" />

      

        <MnpAppHeader
          title="Citizen Details"
          subtitle="Citizen profile information"
          
        />
        <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          {/* Profile Header */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {String(name).charAt(0).toUpperCase()}
              </Text>
            </View>

            <Text style={styles.name}>{name}</Text>

            <Text style={styles.mobile}>{mobile}</Text>
          </View>

          {/* Personal Information */}
          <Text style={styles.sectionTitle}>
            Personal Information
          </Text>

          <View style={styles.detailsCard}>
            <DetailRow label="Citizen ID" value={citizenId} />
            <DetailRow label="Full Name" value={name} />
            <DetailRow label="Mobile Number" value={mobile} />
            <DetailRow label="Email" value={email} />
          </View>

          {/* Address Information */}
          <Text style={styles.sectionTitle}>
            Address Information
          </Text>

          <View style={styles.detailsCard}>
            <DetailRow label="Address" value={address} />
            <DetailRow label="Ward ID" value={wardId} />
          </View>

          {/* Property / Survey data, when returned by the citizen API */}
          <Text style={styles.sectionTitle}>Property & Tax Assessment</Text>
          <View style={styles.detailsCard}>
            <DetailRow label="Property Type" value={citizen.propertyType ?? citizen.PropertyType ?? '-'} />
            <DetailRow label="Built-up Area" value={citizen.builtUpArea ?? citizen.BuiltUpArea ?? '-'} />
            <DetailRow label="Water Supply" value={citizen.waterConnection ?? citizen.WaterConnection ?? '-'} />
            <DetailRow label="Property Tax" value={citizen.propertyTax ?? citizen.PropertyTax ?? '-'} />
            <DetailRow label="Plot / House No." value={citizen.plotNo ?? citizen.PlotNo ?? citizen.propertyNo ?? '-'} />
          </View>

          <Text style={styles.sectionTitle}>GIS Geo-Tag Location</Text>
          <View style={styles.detailsCard}>
            <DetailRow label="Latitude" value={citizen.latitude ?? citizen.Latitude ?? '-'} />
            <DetailRow label="Longitude" value={citizen.longitude ?? citizen.Longitude ?? '-'} />
            <DetailRow label="Aadhaar (last 4)" value={citizen.aadhaarLast4 ? `XXXX-XXXX-${citizen.aadhaarLast4}` : '-'} />
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: any;
}) => {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>
        {String(value ?? '-')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 30,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    padding: 24,
    marginBottom: 25,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  avatarText: {
    fontSize: 30,
    fontWeight: '700',
    color: '#1E3A8A',
  },

  name: {
    fontSize: 21,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
  },

  mobile: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 7,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },

  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 16,
    marginBottom: 25,
  },

  detailRow: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 6,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
});
