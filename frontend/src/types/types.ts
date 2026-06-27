// User state
export interface User {
  id?: number;
  userId?: string;
  username?: string;
  password?: string;
  credential?: string;
}

export interface UserState {
  user: User | null;
  users: User[] | null;
  loading: boolean;
  error: string | null;
}

export interface UserResponse {
  data: {
    user: User;
  };
  status: boolean;
  message: string | null;
}

export interface MultiUserResponse {
  status: boolean;
  message: string;
  data: {
    user: User[];
  };
}

// Device state
export interface Device {
  id?: number;
  deviceId?: string;
  samId?: string;
  deviceIP?: string;
  deviceUsername?: string;
  deviceRootFolder?: string;
  cameraIP?: string;
  cameraUsername?: string;
  cameraPassword?: string;
  cameraRootFolder?: string;
  cameraType?: string;
  location?: string;
  speedThreshold?: string;
  speed_limit?: number;
  speedCalFactor?: number;
  speedCalOffset?: number;
  speedCalUpdatedAt?: string;
  record?: number;
  gateway?: string;
  subnet?: string;
  ip?: string;
  timezone?: number;
}

export interface DeviceState {
  devices: Device[] | [];
  loading: boolean;
  error: string | null;
  selectedDevice: string | null;
}

export interface DeviceResponse {
  data: {
    device: Device[] | [];
  };
  status: boolean;
  message: string | null;
}

// Data state
export interface Datas {
  id?: number;
  speed?: number;
  speedRaw?: number;
  video?: string;
  localVideo?: string;
  deviceId?: string;
  samId?: string;
  category?: string;
  timestamp?: string;
  minSpeed?: string;
  maxSpeed?: string;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

export interface DataState {
  data: Datas[] | [];
  loading: boolean;
  error: string | null;
}

export interface DataResponse {
  data: {
    data: Datas[] | [];
  };
  status: boolean;
  message: string | null;
}

export interface Raspi {
  samId: string;
  status?: string;
  data?: any;
  speed_limit?: number;
  record?: number;
  gateway?: string;
  subnet?: string;
  ip?: string;
  timezone?: number;
  timeserver?: string;
  name?: string;
}

export interface RaspiState {
  raspi: Raspi | null;
  loading: boolean;
  error: string | null;
  isConnect: Record<string, boolean>;
  selectedDevice: string | null;
}

// schedule state
export interface Schedules {
  id?: string;
  samIds?: string;
  startTime?: string;
  type?: "daily" | "12h";
  isActive?: boolean;
}

export interface ScheduleState {
  data: Schedules[] | [];
  loading: boolean;
  error: string | null;
}

export interface ScheduleResponse {
  data: Schedules[] | [];
  status: boolean;
  message: string | null;
}

// location state
export interface Locations {
  id?: number;
  location?: string;
}

export interface LocationState {
  data: Locations[] | [];
  loading: boolean;
  error: string | null;
}

export interface LocationResponse {
  data: Locations[] | [];
  status: boolean;
  message: string | null;
}
