
import {citizenApi} from '@features/citizens/service/citizenApi';
import {wardService} from '@features/citizens/service/wardService';
import {propertyApi} from '../../property/services/propertyApi';
import {waterConnectionApi} from '../../water/services/waterConnectionApi';



const extractArray = (response: any): any[] => {
  let data = response;

  for (let i = 0; i < 3; i++) {
    if (Array.isArray(data)) {
      return data;
    }

    if (data?.data !== undefined) {
      data = data.data;
      continue;
    }

    break;
  }

  return Array.isArray(data) ? data : [];
};




const filterDeletedRecords = (records: any[]) => {
  return records.filter(
    item =>
      item?.isDeleted !== true &&
      item?.IsDeleted !== true,
  );
};



export const homeService = {
  getDashboardCounts: async () => {
    const [
      citizensResponse,
      wardsResponse,
      propertiesResponse,
      waterConnectionsResponse,
    ] = await Promise.all([
      citizenApi.getAllCitizens(),
      wardService.getAllWards(),
      propertyApi.getAllProperties(),
      waterConnectionApi.getAll(),
    ]);

    const citizens = filterDeletedRecords(
      extractArray(citizensResponse),
    );

    const wards = filterDeletedRecords(
      extractArray(wardsResponse),
    );

    const properties = filterDeletedRecords(
      extractArray(propertiesResponse),
    );

    const waterConnections = filterDeletedRecords(
      extractArray(waterConnectionsResponse),
    );

    return {
      totalCitizens: citizens.length,
      totalWards: wards.length,
     totalProperties: properties.length,
      totalWaterConnections: waterConnections.length,
    };
  },

  // Logged-in surveyor's latest 5 citizens

// getRecentCitizens: async (userId: string) => {
//   if (!userId) {
//     return [];
//   }

//   const response = await citizenApi.getAllCitizens();

//   const citizens = filterDeletedRecords(
//     extractArray(response),
//   );

//   return citizens
//     .filter(citizen => {
//       const createdBy =
//         citizen.createdBy ?? citizen.CreatedBy;

//       return String(createdBy) === String(userId);
//     })
//     .sort((a, b) => {
//       const dateA = new Date(
//         a.createdAt ?? a.CreatedAt ?? 0,
//       ).getTime();

//       const dateB = new Date(
//         b.createdAt ?? b.CreatedAt ?? 0,
//       ).getTime();

//       return dateB - dateA;
//     })
//     .slice(0, 3);
// },


getRecentCitizens: async (_userId?: string) => {
  const response = await citizenApi.getAllCitizens();

  console.log('FULL CITIZEN RESPONSE:', JSON.stringify(response));

  const citizens = filterDeletedRecords(
    extractArray(response),
  );

  console.log('EXTRACTED CITIZENS:', citizens.length);

  const latestCitizens = [...citizens]
    .sort((a, b) => {
      const dateA = new Date(
        a.createdAt ?? a.CreatedAt ?? 0,
      ).getTime();

      const dateB = new Date(
        b.createdAt ?? b.CreatedAt ?? 0,
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 3);

  console.log('LATEST 3 CITIZENS:', latestCitizens);

  return latestCitizens;
},





};
