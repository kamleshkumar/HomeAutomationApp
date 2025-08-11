import AsyncStorage from '@react-native-async-storage/async-storage';
import { Device, Room, Scene, Automation, Task, Reminder, Note, AppSettings } from '../types';

class StorageService {
  private static instance: StorageService;
  
  // Storage keys
  private readonly KEYS = {
    DEVICES: 'home_automation_devices',
    ROOMS: 'home_automation_rooms',
    SCENES: 'home_automation_scenes',
    AUTOMATIONS: 'home_automation_automations',
    TASKS: 'home_automation_tasks',
    REMINDERS: 'home_automation_reminders',
    NOTES: 'home_automation_notes',
    SETTINGS: 'home_automation_settings',
    VOICE_COMMANDS: 'home_automation_voice_commands',
    ESP32_DEVICES: 'home_automation_esp32_devices',
  };

  // Initialize storage
  async initialize(): Promise<void> {
    try {
      // Check if data exists, if not create default data
      const hasData = await this.hasData();
      if (!hasData) {
        await this.createDefaultData();
      }
    } catch (error) {
      console.error('Error initializing storage:', error);
    }
  }

  // Check if data exists
  private async hasData(): Promise<boolean> {
    try {
      const devices = await this.getDevices();
      return devices.length > 0;
    } catch {
      return false;
    }
  }

  // Create default data
  private async createDefaultData(): Promise<void> {
    try {
      // Default rooms
      const defaultRooms: Room[] = [
        {
          id: '1',
          name: 'Living Room',
          devices: [],
          color: '#FF6B6B',
          icon: 'sofa',
        },
        {
          id: '2',
          name: 'Bedroom',
          devices: [],
          color: '#4ECDC4',
          icon: 'bed',
        },
        {
          id: '3',
          name: 'Kitchen',
          devices: [],
          color: '#45B7D1',
          icon: 'stove',
        },
        {
          id: '4',
          name: 'Bathroom',
          devices: [],
          color: '#96CEB4',
          icon: 'shower',
        },
      ];

      // Default settings
      const defaultSettings: AppSettings = {
        voiceEnabled: true,
        voiceLanguage: 'en',
        autoSync: true,
        notificationsEnabled: true,
        theme: 'auto',
        offlineMode: false,
      };

      await this.saveRooms(defaultRooms);
      await this.saveSettings(defaultSettings);
      
      console.log('Default data created successfully');
    } catch (error) {
      console.error('Error creating default data:', error);
    }
  }

  // Generic save method
  private async saveDataInternal<T>(key: string, data: T): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      await AsyncStorage.setItem(key, jsonData);
    } catch (error) {
      console.error(`Error saving data for key ${key}:`, error);
      throw error;
    }
  }

  // Generic load method
  private async loadDataInternal<T>(key: string, defaultValue: T): Promise<T> {
    try {
      const jsonData = await AsyncStorage.getItem(key);
      if (jsonData) {
        return JSON.parse(jsonData);
      }
      return defaultValue;
    } catch (error) {
      console.error(`Error loading data for key ${key}:`, error);
      return defaultValue;
    }
  }

  // Device storage methods
  async saveDevices(devices: Device[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.DEVICES, devices);
  }

  async getDevices(): Promise<Device[]> {
    return await this.loadDataInternal(this.KEYS.DEVICES, []);
  }

  // Room storage methods
  async saveRooms(rooms: Room[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.ROOMS, rooms);
  }

  async getRooms(): Promise<Room[]> {
    return await this.loadDataInternal(this.KEYS.ROOMS, []);
  }

  // Scene storage methods
  async saveScenes(scenes: Scene[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.SCENES, scenes);
  }

  async getScenes(): Promise<Scene[]> {
    return await this.loadDataInternal(this.KEYS.SCENES, []);
  }

  // Automation storage methods
  async saveAutomations(automations: Automation[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.AUTOMATIONS, automations);
  }

  async getAutomations(): Promise<Automation[]> {
    return await this.loadDataInternal(this.KEYS.AUTOMATIONS, []);
  }

  // Task storage methods
  async saveTasks(tasks: Task[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.TASKS, tasks);
  }

  async getTasks(): Promise<Task[]> {
    return await this.loadDataInternal(this.KEYS.TASKS, []);
  }

  // Reminder storage methods
  async saveReminders(reminders: Reminder[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.REMINDERS, reminders);
  }

  async getReminders(): Promise<Reminder[]> {
    return await this.loadDataInternal(this.KEYS.REMINDERS, []);
  }

  // Note storage methods
  async saveNotes(notes: Note[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.NOTES, notes);
  }

  async getNotes(): Promise<Note[]> {
    return await this.loadDataInternal(this.KEYS.NOTES, []);
  }

  // Settings storage methods
  async saveSettings(settings: AppSettings): Promise<void> {
    await this.saveDataInternal(this.KEYS.SETTINGS, settings);
  }

  async getSettings(): Promise<AppSettings> {
    const defaultSettings: AppSettings = {
      voiceEnabled: true,
      voiceLanguage: 'en',
      autoSync: true,
      notificationsEnabled: true,
      theme: 'auto',
      offlineMode: false,
    };
    return await this.loadDataInternal(this.KEYS.SETTINGS, defaultSettings);
  }

  // Voice commands storage methods
  async saveVoiceCommands(voiceCommands: any[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.VOICE_COMMANDS, voiceCommands);
  }

  async getVoiceCommands(): Promise<any[]> {
    return await this.loadDataInternal(this.KEYS.VOICE_COMMANDS, []);
  }

  // ESP32 devices storage methods
  async saveESP32Devices(esp32Devices: any[]): Promise<void> {
    await this.saveDataInternal(this.KEYS.ESP32_DEVICES, esp32Devices);
  }

  async getESP32Devices(): Promise<any[]> {
    return await this.loadDataInternal(this.KEYS.ESP32_DEVICES, []);
  }

  // Link storage methods
  async saveLinks(links: any[]): Promise<void> {
    await this.saveDataInternal('links', links);
  }

  async getLinks(): Promise<any[]> {
    return await this.loadDataInternal('links', []);
  }

  // Generic data methods for any key
  async saveData(key: string, data: any): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      await AsyncStorage.setItem(key, jsonData);
    } catch (error) {
      console.error(`Error saving data for key ${key}:`, error);
      throw error;
    }
  }

  async getData(key: string): Promise<any> {
    try {
      const jsonData = await AsyncStorage.getItem(key);
      if (jsonData) {
        return JSON.parse(jsonData);
      }
      return null;
    } catch (error) {
      console.error(`Error loading data for key ${key}:`, error);
      return null;
    }
  }

  // Backup all data
  async backupData(): Promise<{
    devices: Device[];
    rooms: Room[];
    scenes: Scene[];
    automations: Automation[];
    tasks: Task[];
    reminders: Reminder[];
    notes: Note[];
    settings: AppSettings;
    voiceCommands: any[];
    esp32Devices: any[];
  }> {
    try {
      const [
        devices,
        rooms,
        scenes,
        automations,
        tasks,
        reminders,
        notes,
        settings,
        voiceCommands,
        esp32Devices,
      ] = await Promise.all([
        this.getDevices(),
        this.getRooms(),
        this.getScenes(),
        this.getAutomations(),
        this.getTasks(),
        this.getReminders(),
        this.getNotes(),
        this.getSettings(),
        this.getVoiceCommands(),
        this.getESP32Devices(),
      ]);

      return {
        devices,
        rooms,
        scenes,
        automations,
        tasks,
        reminders,
        notes,
        settings,
        voiceCommands,
        esp32Devices,
      };
    } catch (error) {
      console.error('Error creating backup:', error);
      throw error;
    }
  }

  // Restore data from backup
  async restoreData(backup: any): Promise<void> {
    try {
      await Promise.all([
        this.saveDevices(backup.devices || []),
        this.saveRooms(backup.rooms || []),
        this.saveScenes(backup.scenes || []),
        this.saveAutomations(backup.automations || []),
        this.saveTasks(backup.tasks || []),
        this.saveReminders(backup.reminders || []),
        this.saveNotes(backup.notes || []),
        this.saveSettings(backup.settings || {}),
        this.saveVoiceCommands(backup.voiceCommands || []),
        this.saveESP32Devices(backup.esp32Devices || []),
      ]);

      console.log('Data restored successfully');
    } catch (error) {
      console.error('Error restoring data:', error);
      throw error;
    }
  }

  // Clear all data
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove(Object.values(this.KEYS));
      console.log('All data cleared successfully');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }

  // Get storage statistics
  async getStorageStats(): Promise<{
    totalSize: number;
    itemCount: number;
    keys: string[];
  }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const data = await AsyncStorage.multiGet(keys);
      
      let totalSize = 0;
      data.forEach(([key, value]) => {
        if (value) {
          totalSize += value.length;
        }
      });

      return {
        totalSize,
        itemCount: keys.length,
        keys,
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return {
        totalSize: 0,
        itemCount: 0,
        keys: [],
      };
    }
  }

  // Export data as JSON
  async exportData(): Promise<string> {
    try {
      const backup = await this.backupData();
      return JSON.stringify(backup, null, 2);
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }

  // Import data from JSON
  async importData(jsonData: string): Promise<void> {
    try {
      const backup = JSON.parse(jsonData);
      await this.restoreData(backup);
    } catch (error) {
      console.error('Error importing data:', error);
      throw error;
    }
  }

  // Migrate data (for app updates)
  async migrateData(fromVersion: string, toVersion: string): Promise<void> {
    try {
      console.log(`Migrating data from ${fromVersion} to ${toVersion}`);
      
      // Add migration logic here when needed
      // Example: if (fromVersion === '1.0.0' && toVersion === '1.1.0') {
      //   // Migration logic
      // }
      
      // Save current version
      await AsyncStorage.setItem('app_version', toVersion);
    } catch (error) {
      console.error('Error migrating data:', error);
      throw error;
    }
  }

  // Get app version
  async getAppVersion(): Promise<string> {
    try {
      return await AsyncStorage.getItem('app_version') || '1.0.0';
    } catch {
      return '1.0.0';
    }
  }

  // Set app version
  async setAppVersion(version: string): Promise<void> {
    try {
      await AsyncStorage.setItem('app_version', version);
    } catch (error) {
      console.error('Error setting app version:', error);
    }
  }
}

export default new StorageService();
