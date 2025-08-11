export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  room: string;
  status: DeviceStatus;
  capabilities: DeviceCapabilities;
  connectivity: ConnectivityInfo;
  commands: DeviceCommands;
  lastSeen: Date;
  isOnline: boolean;
}

export type DeviceType = 
  | 'bulb' 
  | 'socket' 
  | 'light' 
  | 'curtain' 
  | 'fan' 
  | 'rgb_led' 
  | 'ir_remote' 
  | 'sensor' 
  | 'custom';

export interface DeviceStatus {
  isOn: boolean;
  brightness?: number; // 0-100
  color?: string; // hex color
  position?: number; // for curtains 0-100
  speed?: number; // for fans 1-5
  temperature?: number;
  humidity?: number;
  motion?: boolean;
}

export interface DeviceCapabilities {
  onOff: boolean;
  dim: boolean;
  color: boolean;
  curtain: boolean;
  fanSpeed: boolean;
  irControl: boolean;
  sensor: boolean;
}

export interface ConnectivityInfo {
  type: 'bluetooth' | 'wifi';
  deviceId?: string; // ESP32 device ID
  bluetoothId?: string; // MAC address or UUID
  wifiIp?: string;
  isConnected: boolean;
  signalStrength?: number; // RSSI for BT, signal % for WiFi
}

export interface DeviceCommands {
  on: string;
  off: string;
  toggle?: string;
  setBrightness?: string; // template with {value}
  setColor?: string; // template with {color}
  setPosition?: string; // template with {position}
  setSpeed?: string; // template with {speed}
  custom?: Record<string, string>;
}

export interface Room {
  id: string;
  name: string;
  devices: string[]; // device IDs
  color?: string;
  icon?: string;
}

export interface Scene {
  id: string;
  name: string;
  description?: string;
  devices: SceneDevice[];
  isActive: boolean;
  createdAt: Date;
}

export interface SceneDevice {
  deviceId: string;
  commands: {
    type: 'on' | 'off' | 'brightness' | 'color' | 'position' | 'speed';
    value?: any;
  }[];
}

export interface Automation {
  id: string;
  name: string;
  description?: string;
  trigger: AutomationTrigger;
  conditions?: AutomationCondition[];
  actions: AutomationAction[];
  isEnabled: boolean;
  createdAt: Date;
}

export interface AutomationTrigger {
  type: 'time' | 'sensor' | 'device' | 'voice' | 'sunrise' | 'sunset';
  time?: {
    hour: number;
    minute: number;
    days: number[]; // 0-6 (Sunday-Saturday)
  };
  sensor?: {
    deviceId: string;
    type: 'motion' | 'temperature' | 'humidity' | 'light';
    threshold?: number;
    operator?: 'gt' | 'lt' | 'eq';
  };
  device?: {
    deviceId: string;
    state: 'on' | 'off' | 'changed';
  };
  voice?: {
    command: string;
  };
}

export interface AutomationCondition {
  type: 'time' | 'device' | 'sensor';
  time?: {
    startHour?: number;
    endHour?: number;
    days?: number[];
  };
  device?: {
    deviceId: string;
    state: 'on' | 'off';
  };
  sensor?: {
    deviceId: string;
    type: 'motion' | 'temperature' | 'humidity' | 'light';
    threshold: number;
    operator: 'gt' | 'lt' | 'eq';
  };
}

export interface AutomationAction {
  type: 'device' | 'scene' | 'notification';
  device?: {
    deviceId: string;
    commands: {
      type: 'on' | 'off' | 'brightness' | 'color' | 'position' | 'speed';
      value?: any;
    }[];
  };
  scene?: {
    sceneId: string;
    activate: boolean;
  };
  notification?: {
    title: string;
    message: string;
  };
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  createdAt: Date;
  room?: string;
}

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  dateTime: Date;
  isActive: boolean;
  repeat?: 'none' | 'daily' | 'weekly' | 'monthly';
  createdAt: Date;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

export interface ESP32Device {
  id: string;
  name: string;
  type: 'bluetooth' | 'wifi';
  bluetoothId?: string;
  wifiIp?: string;
  isConnected: boolean;
  lastSeen: Date;
  devices: string[]; // controlled device IDs
}

export interface VoiceCommand {
  id: string;
  phrase: string;
  action: {
    type: 'device' | 'scene' | 'automation';
    targetId: string;
    commands?: any[];
  };
  isEnabled: boolean;
}

export interface AppSettings {
  voiceEnabled: boolean;
  voiceLanguage: string;
  autoSync: boolean;
  notificationsEnabled: boolean;
  theme: 'light' | 'dark' | 'auto';
  offlineMode: boolean;
}
