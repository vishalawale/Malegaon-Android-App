export interface WaterConnectionCreateRequest {
  waterConsumerId: number;
  waterTariffId: number | null;
  connectionNumber: string;
  connectionType: string;
  connectionAddress: string;
  connectionDate: string | null;
  meterNumber: string | null;
  meterInstalled: boolean;
  connectionStatus: string | null;
  disconnectionDate: string | null;
  remarks: string | null;
  isActive: boolean | null;
}

export interface WaterConnection {
  waterConnectionId: number;
  waterConsumerId: number;
  waterTariffId: number | null;
  connectionNumber: string;
  connectionType: string;
  connectionAddress: string;
  connectionDate: string | null;
  meterNumber: string | null;
  meterInstalled: boolean;
  connectionStatus: string | null;
  disconnectionDate: string | null;
  remarks: string | null;
  isActive: boolean | null;
}

export interface WaterTariff {
  waterTariffId: number;
  tariffName: string;
  tariffType?: string;
  amount?: number;
  isActive?: boolean;
}