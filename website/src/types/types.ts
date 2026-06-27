// Domain types — aligned with SAM backend API

export interface User {
  id?: number;
  userId?: string;
  username?: string;
  credential?: string;
}

export interface Device {
  id?: number;
  deviceId?: string;
  samId?: string;
  deviceIP?: string;
  deviceUsername?: string;
  deviceRootFolder?: string;
  cameraIP?: string;
  cameraType?: string;
  location?: string;
  timezone?: number;
}

export interface Datas {
  id?: number;
  speed?: number;
  video?: string;
  localVideo?: string;
  samId?: string;
  category?: string;
  createdAt?: string;
}

export interface Locations {
  id?: number;
  location?: string;
}

export interface DataSummaryRow {
  samId?: string;
  totalRecords?: number;
  averageSpeed?: number;
  overSpeed?: number;
}

export interface Schedule {
  id?: number;
  samIds?: string;
  startTime?: string;
  type?: "daily" | "12h";
  isActive?: boolean;
}

export interface RaspiConfig {
  speed_limit?: number;
  record?: number;
  gateway?: string;
  subnet?: string;
  ip?: string;
  timezone?: number;
  timeserver?: string;
  name?: string;
  status?: string;
}
