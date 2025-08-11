import { Device, DeviceType, DeviceStatus, DeviceCommands } from '../types';

class DeviceService {
  private devices: Device[] = [];
  private listeners: ((devices: Device[]) => void)[] = [];

  // Initialize with mock data
  initialize() {
    this.devices = [
      {
        id: 'device1',
        name: 'Living Room Light',
        type: 'bulb',
        room: 'Living Room',
        status: { isOn: true, brightness: 80 },
        capabilities: {
          onOff: true,
          dim: true,
          color: false,
          curtain: false,
          fanSpeed: false,
          irControl: false,
          sensor: false,
        },
        connectivity: {
          type: 'wifi',
          isConnected: true,
          wifiIp: '192.168.1.100',
          signalStrength: 85,
        },
        commands: {
          on: 'ON',
          off: 'OFF',
          setBrightness: 'BRIGHTNESS_{value}',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
      {
        id: 'device2',
        name: 'Smart Curtain',
        type: 'curtain',
        room: 'Living Room',
        status: { isOn: false, position: 0 },
        capabilities: {
          onOff: true,
          dim: false,
          color: false,
          curtain: true,
          fanSpeed: false,
          irControl: false,
          sensor: false,
        },
        connectivity: {
          type: 'bluetooth',
          isConnected: true,
          bluetoothId: 'ESP32_001',
          signalStrength: -45,
        },
        commands: {
          on: 'CURTAIN_OPEN',
          off: 'CURTAIN_CLOSE',
          setPosition: 'CURTAIN_POS_{position}',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
    ];
    this.notifyListeners();
  }

  // Get all devices
  getDevices(): Device[] {
    return this.devices;
  }

  // Get device by ID
  getDevice(id: string): Device | undefined {
    return this.devices.find(device => device.id === id);
  }

  // Get devices by room
  getDevicesByRoom(room: string): Device[] {
    return this.devices.filter(device => device.room === room);
  }

  // Get devices by type
  getDevicesByType(type: DeviceType): Device[] {
    return this.devices.filter(device => device.type === type);
  }

  // Add new device
  addDevice(device: Omit<Device, 'id' | 'lastSeen' | 'isOnline'>): Device {
    const newDevice: Device = {
      ...device,
      id: `device${Date.now()}`,
      lastSeen: new Date(),
      isOnline: false,
    };
    this.devices.push(newDevice);
    this.notifyListeners();
    return newDevice;
  }

  // Update device
  updateDevice(id: string, updates: Partial<Device>): Device | null {
    const index = this.devices.findIndex(device => device.id === id);
    if (index !== -1) {
      this.devices[index] = { ...this.devices[index], ...updates };
      this.notifyListeners();
      return this.devices[index];
    }
    return null;
  }

  // Delete device
  deleteDevice(id: string): boolean {
    const index = this.devices.findIndex(device => device.id === id);
    if (index !== -1) {
      this.devices.splice(index, 1);
      this.notifyListeners();
      return true;
    }
    return false;
  }

  // Toggle device on/off
  async toggleDevice(id: string): Promise<boolean> {
    const device = this.getDevice(id);
    if (!device) return false;

    const newStatus: DeviceStatus = {
      ...device.status,
      isOn: !device.status.isOn,
    };

    const success = await this.sendCommand(device, newStatus.isOn ? 'on' : 'off');
    if (success) {
      this.updateDevice(id, { status: newStatus });
    }
    return success;
  }

  // Set device brightness
  async setBrightness(id: string, brightness: number): Promise<boolean> {
    const device = this.getDevice(id);
    if (!device || !device.capabilities.dim) return false;

    const newStatus: DeviceStatus = {
      ...device.status,
      brightness: Math.max(0, Math.min(100, brightness)),
      isOn: brightness > 0,
    };

    const success = await this.sendCommand(device, 'setBrightness', { value: newStatus.brightness });
    if (success) {
      this.updateDevice(id, { status: newStatus });
    }
    return success;
  }

  // Set device color
  async setColor(id: string, color: string): Promise<boolean> {
    const device = this.getDevice(id);
    if (!device || !device.capabilities.color) return false;

    const newStatus: DeviceStatus = {
      ...device.status,
      color,
    };

    const success = await this.sendCommand(device, 'setColor', { color });
    if (success) {
      this.updateDevice(id, { status: newStatus });
    }
    return success;
  }

  // Set curtain position
  async setCurtainPosition(id: string, position: number): Promise<boolean> {
    const device = this.getDevice(id);
    if (!device || !device.capabilities.curtain) return false;

    const newStatus: DeviceStatus = {
      ...device.status,
      position: Math.max(0, Math.min(100, position)),
      isOn: position > 0,
    };

    const success = await this.sendCommand(device, 'setPosition', { position: newStatus.position });
    if (success) {
      this.updateDevice(id, { status: newStatus });
    }
    return success;
  }

  // Set fan speed
  async setFanSpeed(id: string, speed: number): Promise<boolean> {
    const device = this.getDevice(id);
    if (!device || !device.capabilities.fanSpeed) return false;

    const newStatus: DeviceStatus = {
      ...device.status,
      speed: Math.max(1, Math.min(5, speed)),
      isOn: speed > 0,
    };

    const success = await this.sendCommand(device, 'setSpeed', { speed: newStatus.speed });
    if (success) {
      this.updateDevice(id, { status: newStatus });
    }
    return success;
  }

  // Send command to device
  private async sendCommand(device: Device, command: string, params?: any): Promise<boolean> {
    try {
      let commandString = device.commands[command as keyof DeviceCommands];
      
      if (!commandString) {
        console.error(`Command ${command} not found for device ${device.id}`);
        return false;
      }

      // Replace placeholders with actual values
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          commandString = commandString!.replace(`{${key}}`, String(value));
        });
      }

      // Send command based on connectivity type
      if (device.connectivity.type === 'wifi') {
        return await this.sendWifiCommand(device, commandString);
      } else if (device.connectivity.type === 'bluetooth') {
        return await this.sendBluetoothCommand(device, commandString);
      }

      return false;
    } catch (error) {
      console.error('Error sending command:', error);
      return false;
    }
  }

  // Send command via WiFi
  private async sendWifiCommand(device: Device, command: string): Promise<boolean> {
    try {
      if (!device.connectivity.wifiIp) return false;

      const response = await fetch(`http://${device.connectivity.wifiIp}/command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          deviceId: device.id,
          command,
          timestamp: Date.now(),
        }),
        timeout: 5000,
      });

      return response.ok;
    } catch (error) {
      console.error('WiFi command error:', error);
      return false;
    }
  }

  // Send command via Bluetooth
  private async sendBluetoothCommand(device: Device, command: string): Promise<boolean> {
    try {
      if (!device.connectivity.bluetoothId) return false;

      // TODO: Implement actual Bluetooth communication
      // For now, simulate successful command
      console.log(`Bluetooth command to ${device.connectivity.bluetoothId}: ${command}`);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      return true;
    } catch (error) {
      console.error('Bluetooth command error:', error);
      return false;
    }
  }

  // Update device status (called by ESP32 or sensors)
  updateDeviceStatus(id: string, status: Partial<DeviceStatus>): void {
    const device = this.getDevice(id);
    if (device) {
      this.updateDevice(id, {
        status: { ...device.status, ...status },
        lastSeen: new Date(),
        isOnline: true,
      });
    }
  }

  // Check device connectivity
  async checkConnectivity(): Promise<void> {
    for (const device of this.devices) {
      try {
        let isOnline = false;
        
        if (device.connectivity.type === 'wifi' && device.connectivity.wifiIp) {
          // Ping the device
          const response = await fetch(`http://${device.connectivity.wifiIp}/status`, {
            method: 'GET',
            timeout: 3000,
          });
          isOnline = response.ok;
        } else if (device.connectivity.type === 'bluetooth') {
          // TODO: Check Bluetooth connectivity
          isOnline = true; // Simulate for now
        }

        if (device.isOnline !== isOnline) {
          this.updateDevice(device.id, { isOnline });
        }
      } catch (error) {
        if (device.isOnline) {
          this.updateDevice(device.id, { isOnline: false });
        }
      }
    }
  }

  // Subscribe to device updates
  subscribe(callback: (devices: Device[]) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify listeners of device changes
  private notifyListeners(): void {
    this.listeners.forEach(callback => callback([...this.devices]));
  }

  // Get device statistics
  getDeviceStats() {
    const total = this.devices.length;
    const online = this.devices.filter(d => d.isOnline).length;
    const byType = this.devices.reduce((acc, device) => {
      acc[device.type] = (acc[device.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const byRoom = this.devices.reduce((acc, device) => {
      acc[device.room] = (acc[device.room] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      online,
      offline: total - online,
      byType,
      byRoom,
    };
  }
}

export default new DeviceService();
