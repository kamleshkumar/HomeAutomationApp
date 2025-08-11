import { Device, VoiceCommand } from '../types';
import DeviceService from './DeviceService';

class VoiceService {
  private isListening = false;
  private voiceCommands: VoiceCommand[] = [];
  private listeners: ((isListening: boolean) => void)[] = [];

  // Initialize with default voice commands
  initialize() {
    this.voiceCommands = [
      {
        id: '1',
        phrase: 'turn on {device}',
        action: {
          type: 'device',
          targetId: '',
          commands: [{ type: 'on' }],
        },
        isEnabled: true,
      },
      {
        id: '2',
        phrase: 'turn off {device}',
        action: {
          type: 'device',
          targetId: '',
          commands: [{ type: 'off' }],
        },
        isEnabled: true,
      },
      {
        id: '3',
        phrase: 'set {device} brightness to {value}',
        action: {
          type: 'device',
          targetId: '',
          commands: [{ type: 'brightness', value: 0 }],
        },
        isEnabled: true,
      },
      {
        id: '4',
        phrase: 'open {device}',
        action: {
          type: 'device',
          targetId: '',
          commands: [{ type: 'position', value: 100 }],
        },
        isEnabled: true,
      },
      {
        id: '5',
        phrase: 'close {device}',
        action: {
          type: 'device',
          targetId: '',
          commands: [{ type: 'position', value: 0 }],
        },
        isEnabled: true,
      },
    ];
  }

  // Start listening for voice commands
  async startListening(): Promise<boolean> {
    try {
      // TODO: Implement actual voice recognition
      // For now, simulate voice recognition
      this.isListening = true;
      this.notifyListeners();
      
      console.log('Voice recognition started...');
      return true;
    } catch (error) {
      console.error('Error starting voice recognition:', error);
      return false;
    }
  }

  // Stop listening for voice commands
  stopListening(): void {
    this.isListening = false;
    this.notifyListeners();
    console.log('Voice recognition stopped');
  }

  // Process voice command
  async processVoiceCommand(command: string): Promise<boolean> {
    try {
      console.log('Processing voice command:', command);
      
      const normalizedCommand = command.toLowerCase().trim();
      const devices = DeviceService.getDevices();
      
      // Find matching voice command pattern
      const matchedCommand = this.findMatchingCommand(normalizedCommand, devices);
      
      if (matchedCommand) {
        return await this.executeVoiceCommand(matchedCommand, devices);
      }
      
      console.log('No matching command found for:', command);
      return false;
    } catch (error) {
      console.error('Error processing voice command:', error);
      return false;
    }
  }

  // Find matching voice command pattern
  private findMatchingCommand(command: string, devices: Device[]): {
    voiceCommand: VoiceCommand;
    device: Device;
    params: any;
  } | null {
    for (const voiceCommand of this.voiceCommands) {
      if (!voiceCommand.isEnabled) continue;

      const pattern = voiceCommand.phrase.toLowerCase();
      const match = this.matchPattern(command, pattern, devices);
      
      if (match) {
        return {
          voiceCommand,
          device: match.device,
          params: match.params,
        };
      }
    }
    return null;
  }

  // Match command pattern with actual command
  private matchPattern(command: string, pattern: string, devices: Device[]): {
    device: Device;
    params: any;
  } | null {
    // Extract device name from pattern
    const deviceMatch = pattern.match(/\{device\}/);
    if (!deviceMatch) return null;

    // Try to find device by name in the command
    for (const device of devices) {
      const deviceName = device.name.toLowerCase();
      if (command.includes(deviceName)) {
        const params: any = {};
        
        // Extract parameters based on pattern
        if (pattern.includes('{value}')) {
          const valueMatch = command.match(/(\d+)/);
          if (valueMatch) {
            params.value = parseInt(valueMatch[1]);
          }
        }
        
        if (pattern.includes('{brightness}')) {
          const brightnessMatch = command.match(/(\d+)/);
          if (brightnessMatch) {
            params.brightness = parseInt(brightnessMatch[1]);
          }
        }
        
        if (pattern.includes('{position}')) {
          const positionMatch = command.match(/(\d+)/);
          if (positionMatch) {
            params.position = parseInt(positionMatch[1]);
          }
        }
        
        if (pattern.includes('{speed}')) {
          const speedMatch = command.match(/(\d+)/);
          if (speedMatch) {
            params.speed = parseInt(speedMatch[1]);
          }
        }
        
        if (pattern.includes('{color}')) {
          const colorMatch = command.match(/(red|green|blue|yellow|white|purple|orange|pink)/);
          if (colorMatch) {
            params.color = colorMatch[1];
          }
        }

        return { device, params };
      }
    }
    return null;
  }

  // Execute voice command
  private async executeVoiceCommand(match: {
    voiceCommand: VoiceCommand;
    device: Device;
    params: any;
  }, devices: Device[]): Promise<boolean> {
    const { voiceCommand, device, params } = match;
    
    try {
      switch (voiceCommand.action.type) {
        case 'device':
          return await this.executeDeviceCommand(device, voiceCommand.action.commands, params);
        case 'scene':
          return await this.executeSceneCommand(voiceCommand.action.targetId);
        case 'automation':
          return await this.executeAutomationCommand(voiceCommand.action.targetId);
        default:
          return false;
      }
    } catch (error) {
      console.error('Error executing voice command:', error);
      return false;
    }
  }

  // Execute device command
  private async executeDeviceCommand(device: Device, commands: any[], params: any): Promise<boolean> {
    try {
      for (const command of commands) {
        switch (command.type) {
          case 'on':
            await DeviceService.toggleDevice(device.id);
            break;
          case 'off':
            await DeviceService.toggleDevice(device.id);
            break;
          case 'brightness':
            const brightness = params.value || params.brightness || command.value;
            if (brightness !== undefined) {
              await DeviceService.setBrightness(device.id, brightness);
            }
            break;
          case 'color':
            const color = params.color || command.value;
            if (color) {
              await DeviceService.setColor(device.id, color);
            }
            break;
          case 'position':
            const position = params.position || command.value;
            if (position !== undefined) {
              await DeviceService.setCurtainPosition(device.id, position);
            }
            break;
          case 'speed':
            const speed = params.speed || command.value;
            if (speed !== undefined) {
              await DeviceService.setFanSpeed(device.id, speed);
            }
            break;
        }
      }
      return true;
    } catch (error) {
      console.error('Error executing device command:', error);
      return false;
    }
  }

  // Execute scene command
  private async executeSceneCommand(sceneId: string): Promise<boolean> {
    // TODO: Implement scene execution
    console.log('Executing scene:', sceneId);
    return true;
  }

  // Execute automation command
  private async executeAutomationCommand(automationId: string): Promise<boolean> {
    // TODO: Implement automation execution
    console.log('Executing automation:', automationId);
    return true;
  }

  // Add custom voice command
  addVoiceCommand(command: Omit<VoiceCommand, 'id'>): VoiceCommand {
    const newCommand: VoiceCommand = {
      ...command,
      id: `voice_${Date.now()}`,
    };
    this.voiceCommands.push(newCommand);
    return newCommand;
  }

  // Remove voice command
  removeVoiceCommand(id: string): boolean {
    const index = this.voiceCommands.findIndex(cmd => cmd.id === id);
    if (index !== -1) {
      this.voiceCommands.splice(index, 1);
      return true;
    }
    return false;
  }

  // Get all voice commands
  getVoiceCommands(): VoiceCommand[] {
    return [...this.voiceCommands];
  }

  // Update voice command
  updateVoiceCommand(id: string, updates: Partial<VoiceCommand>): VoiceCommand | null {
    const index = this.voiceCommands.findIndex(cmd => cmd.id === id);
    if (index !== -1) {
      this.voiceCommands[index] = { ...this.voiceCommands[index], ...updates };
      return this.voiceCommands[index];
    }
    return null;
  }

  // Subscribe to listening state changes
  subscribe(callback: (isListening: boolean) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Notify listeners of state changes
  private notifyListeners(): void {
    this.listeners.forEach(callback => callback(this.isListening));
  }

  // Get listening state
  isListeningForCommands(): boolean {
    return this.isListening;
  }

  // Parse natural language to command
  parseNaturalLanguage(text: string): {
    action: string;
    device?: string;
    params?: any;
  } | null {
    const normalized = text.toLowerCase().trim();
    
    // Common patterns
    const patterns = [
      {
        regex: /turn on (.+)/,
        action: 'turn_on',
        deviceIndex: 1,
      },
      {
        regex: /turn off (.+)/,
        action: 'turn_off',
        deviceIndex: 1,
      },
      {
        regex: /set (.+) brightness to (\d+)/,
        action: 'set_brightness',
        deviceIndex: 1,
        paramIndex: 2,
        paramName: 'brightness',
      },
      {
        regex: /set (.+) to (\d+) percent/,
        action: 'set_percentage',
        deviceIndex: 1,
        paramIndex: 2,
        paramName: 'percentage',
      },
      {
        regex: /open (.+)/,
        action: 'open',
        deviceIndex: 1,
      },
      {
        regex: /close (.+)/,
        action: 'close',
        deviceIndex: 1,
      },
    ];

    for (const pattern of patterns) {
      const match = normalized.match(pattern.regex);
      if (match) {
        const result: any = {
          action: pattern.action,
          device: match[pattern.deviceIndex],
        };

        if (pattern.paramIndex && pattern.paramName) {
          result.params = {
            [pattern.paramName]: parseInt(match[pattern.paramIndex]),
          };
        }

        return result;
      }
    }

    return null;
  }
}

export default new VoiceService();
