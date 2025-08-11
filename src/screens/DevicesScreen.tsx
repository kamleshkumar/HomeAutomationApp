import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Button,
  FAB,
  List,
  Searchbar,
  Chip,
  Avatar,
  Text,
  useTheme,
  Portal,
  Modal,
  TextInput,
  SegmentedButtons,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Device, Room, DeviceType } from '../types';

const DevicesScreen: React.FC = () => {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [addDeviceVisible, setAddDeviceVisible] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: '',
    type: 'bulb' as DeviceType,
    room: '',
  });

  // Mock data for demonstration
  useEffect(() => {
    loadDevicesData();
  }, []);

  const loadDevicesData = () => {
    // Mock rooms
    const mockRooms: Room[] = [
      {
        id: '1',
        name: 'Living Room',
        devices: ['device1', 'device2', 'device3'],
        color: '#FF6B6B',
        icon: 'sofa',
      },
      {
        id: '2',
        name: 'Bedroom',
        devices: ['device4', 'device5'],
        color: '#4ECDC4',
        icon: 'bed',
      },
      {
        id: '3',
        name: 'Kitchen',
        devices: ['device6', 'device7'],
        color: '#45B7D1',
        icon: 'stove',
      },
      {
        id: '4',
        name: 'Bathroom',
        devices: ['device8'],
        color: '#96CEB4',
        icon: 'shower',
      },
    ];

    // Mock devices
    const mockDevices: Device[] = [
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
        },
        commands: {
          on: 'CURTAIN_OPEN',
          off: 'CURTAIN_CLOSE',
          setPosition: 'CURTAIN_POS_{position}',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
      {
        id: 'device3',
        name: 'RGB LED Strip',
        type: 'rgb_led',
        room: 'Living Room',
        status: { isOn: true, brightness: 60, color: '#FF0000' },
        capabilities: {
          onOff: true,
          dim: true,
          color: true,
          curtain: false,
          fanSpeed: false,
          irControl: false,
          sensor: false,
        },
        connectivity: {
          type: 'wifi',
          isConnected: true,
          wifiIp: '192.168.1.101',
        },
        commands: {
          on: 'ON',
          off: 'OFF',
          setBrightness: 'BRIGHTNESS_{value}',
          setColor: 'COLOR_{color}',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
      {
        id: 'device4',
        name: 'Bedroom Light',
        type: 'bulb',
        room: 'Bedroom',
        status: { isOn: false, brightness: 0 },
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
          wifiIp: '192.168.1.102',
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
        id: 'device5',
        name: 'Bedroom Fan',
        type: 'fan',
        room: 'Bedroom',
        status: { isOn: true, speed: 3 },
        capabilities: {
          onOff: true,
          dim: false,
          color: false,
          curtain: false,
          fanSpeed: true,
          irControl: false,
          sensor: false,
        },
        connectivity: {
          type: 'bluetooth',
          isConnected: true,
          bluetoothId: 'ESP32_002',
        },
        commands: {
          on: 'FAN_ON',
          off: 'FAN_OFF',
          setSpeed: 'FAN_SPEED_{speed}',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
      {
        id: 'device6',
        name: 'Kitchen Light',
        type: 'bulb',
        room: 'Kitchen',
        status: { isOn: true, brightness: 100 },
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
          wifiIp: '192.168.1.103',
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
        id: 'device7',
        name: 'Motion Sensor',
        type: 'sensor',
        room: 'Kitchen',
        status: { isOn: false, motion: false },
        capabilities: {
          onOff: false,
          dim: false,
          color: false,
          curtain: false,
          fanSpeed: false,
          irControl: false,
          sensor: true,
        },
        connectivity: {
          type: 'wifi',
          isConnected: true,
          wifiIp: '192.168.1.104',
        },
        commands: {
          on: 'STATUS',
          off: 'STATUS',
        },
        lastSeen: new Date(),
        isOnline: true,
      },
      {
        id: 'device8',
        name: 'Bathroom Light',
        type: 'bulb',
        room: 'Bathroom',
        status: { isOn: false, brightness: 0 },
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
          isConnected: false,
          wifiIp: '192.168.1.105',
        },
        commands: {
          on: 'ON',
          off: 'OFF',
          setBrightness: 'BRIGHTNESS_{value}',
        },
        lastSeen: new Date(Date.now() - 300000), // 5 minutes ago
        isOnline: false,
      },
    ];

    setRooms(mockRooms);
    setDevices(mockDevices);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDevicesData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const toggleDevice = (deviceId: string) => {
    setDevices(prev =>
      prev.map(device =>
        device.id === deviceId
          ? { ...device, status: { ...device.status, isOn: !device.status.isOn } }
          : device
      )
    );
  };

  const getDeviceIcon = (type: string) => {
    const icons: Record<string, string> = {
      bulb: 'lightbulb',
      socket: 'power-socket-eu',
      light: 'lightbulb-outline',
      curtain: 'curtains',
      fan: 'fan',
      rgb_led: 'led-strip',
      ir_remote: 'remote',
      sensor: 'motion-sensor',
      custom: 'cog',
    };
    return icons[type] || 'cog';
  };

  const getDeviceStatusText = (device: Device) => {
    if (!device.isOnline) return 'Offline';
    if (device.status.isOn) {
      if (device.capabilities.dim && device.status.brightness !== undefined) {
        return `${device.status.brightness}%`;
      }
      if (device.capabilities.curtain && device.status.position !== undefined) {
        return `${device.status.position}%`;
      }
      if (device.capabilities.fanSpeed && device.status.speed !== undefined) {
        return `Speed ${device.status.speed}`;
      }
      return 'On';
    }
    return 'Off';
  };

  const getDeviceStatusColor = (device: Device) => {
    if (!device.isOnline) return theme.colors.error;
    if (device.status.isOn) return theme.colors.primary;
    return theme.colors.disabled;
  };

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRoom = selectedRoom === 'all' || device.room === rooms.find(r => r.id === selectedRoom)?.name;
    return matchesSearch && matchesRoom;
  });

  const groupedDevices = rooms.reduce((acc, room) => {
    const roomDevices = filteredDevices.filter(device => device.room === room.name);
    if (roomDevices.length > 0) {
      acc[room.name] = roomDevices;
    }
    return acc;
  }, {} as Record<string, Device[]>);

  const addDevice = () => {
    if (newDevice.name && newDevice.room) {
      const device: Device = {
        id: `device${Date.now()}`,
        name: newDevice.name,
        type: newDevice.type,
        room: newDevice.room,
        status: { isOn: false },
        capabilities: getDefaultCapabilities(newDevice.type),
        connectivity: {
          type: 'wifi',
          isConnected: false,
        },
        commands: getDefaultCommands(newDevice.type),
        lastSeen: new Date(),
        isOnline: false,
      };
      setDevices(prev => [...prev, device]);
      setNewDevice({ name: '', type: 'bulb', room: '' });
      setAddDeviceVisible(false);
    }
  };

  const getDefaultCapabilities = (type: DeviceType) => {
    const capabilities = {
      onOff: true,
      dim: false,
      color: false,
      curtain: false,
      fanSpeed: false,
      irControl: false,
      sensor: false,
    };

    switch (type) {
      case 'bulb':
      case 'light':
        capabilities.dim = true;
        break;
      case 'rgb_led':
        capabilities.dim = true;
        capabilities.color = true;
        break;
      case 'curtain':
        capabilities.curtain = true;
        break;
      case 'fan':
        capabilities.fanSpeed = true;
        break;
      case 'ir_remote':
        capabilities.irControl = true;
        break;
      case 'sensor':
        capabilities.sensor = true;
        capabilities.onOff = false;
        break;
    }

    return capabilities;
  };

  const getDefaultCommands = (type: DeviceType) => {
    const commands = {
      on: 'ON',
      off: 'OFF',
    };

    switch (type) {
      case 'bulb':
      case 'light':
        commands.setBrightness = 'BRIGHTNESS_{value}';
        break;
      case 'rgb_led':
        commands.setBrightness = 'BRIGHTNESS_{value}';
        commands.setColor = 'COLOR_{color}';
        break;
      case 'curtain':
        commands.on = 'CURTAIN_OPEN';
        commands.off = 'CURTAIN_CLOSE';
        commands.setPosition = 'CURTAIN_POS_{position}';
        break;
      case 'fan':
        commands.on = 'FAN_ON';
        commands.off = 'FAN_OFF';
        commands.setSpeed = 'FAN_SPEED_{speed}';
        break;
      case 'sensor':
        commands.on = 'STATUS';
        commands.off = 'STATUS';
        break;
    }

    return commands;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Search Bar */}
        <Searchbar
          placeholder="Search devices..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />

        {/* Room Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roomFilter}>
          <Chip
            selected={selectedRoom === 'all'}
            onPress={() => setSelectedRoom('all')}
            style={styles.roomChip}
          >
            All Rooms
          </Chip>
          {rooms.map(room => (
            <Chip
              key={room.id}
              selected={selectedRoom === room.id}
              onPress={() => setSelectedRoom(room.id)}
              style={styles.roomChip}
              avatar={
                <Avatar.Icon
                  size={24}
                  icon={room.icon || 'room'}
                  style={{ backgroundColor: room.color }}
                />
              }
            >
              {room.name}
            </Chip>
          ))}
        </ScrollView>

        {/* Devices by Room */}
        {Object.entries(groupedDevices).map(([roomName, roomDevices]) => (
          <Card key={roomName} style={styles.roomCard}>
            <Card.Content>
              <Title style={styles.roomTitle}>{roomName}</Title>
              {roomDevices.map(device => (
                <List.Item
                  key={device.id}
                  title={device.name}
                  description={`${device.type} • ${getDeviceStatusText(device)}`}
                  left={props => (
                    <List.Icon
                      {...props}
                      icon={getDeviceIcon(device.type)}
                      color={getDeviceStatusColor(device)}
                    />
                  )}
                  right={props => (
                    <View style={styles.deviceActions}>
                      <Button
                        mode={device.status.isOn ? 'contained' : 'outlined'}
                        onPress={() => toggleDevice(device.id)}
                        style={styles.deviceButton}
                        disabled={!device.isOnline}
                      >
                        {device.status.isOn ? 'ON' : 'OFF'}
                      </Button>
                      <Icon
                        name={device.isOnline ? 'wifi' : 'wifi-off'}
                        size={16}
                        color={device.isOnline ? theme.colors.primary : theme.colors.error}
                        style={styles.connectionIcon}
                      />
                    </View>
                  )}
                  style={styles.deviceItem}
                />
              ))}
            </Card.Content>
          </Card>
        ))}

        {filteredDevices.length === 0 && (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Icon name="devices-group" size={64} color={theme.colors.disabled} />
              <Title style={styles.emptyTitle}>No devices found</Title>
              <Text style={styles.emptyText}>
                {searchQuery ? 'Try adjusting your search' : 'Add your first device to get started'}
              </Text>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      {/* Add Device FAB */}
      <FAB
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        icon="plus"
        onPress={() => setAddDeviceVisible(true)}
      />

      {/* Add Device Modal */}
      <Portal>
        <Modal
          visible={addDeviceVisible}
          onDismiss={() => setAddDeviceVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <Title style={styles.modalTitle}>Add New Device</Title>
          
          <TextInput
            label="Device Name"
            value={newDevice.name}
            onChangeText={(text) => setNewDevice(prev => ({ ...prev, name: text }))}
            style={styles.input}
          />

          <Text style={styles.modalLabel}>Device Type</Text>
          <SegmentedButtons
            value={newDevice.type}
            onValueChange={(value) => setNewDevice(prev => ({ ...prev, type: value as DeviceType }))}
            buttons={[
              { value: 'bulb', label: 'Bulb', icon: 'lightbulb' },
              { value: 'curtain', label: 'Curtain', icon: 'curtains' },
              { value: 'fan', label: 'Fan', icon: 'fan' },
              { value: 'sensor', label: 'Sensor', icon: 'motion-sensor' },
            ]}
            style={styles.segmentedButtons}
          />

          <Text style={styles.modalLabel}>Room</Text>
          <SegmentedButtons
            value={newDevice.room}
            onValueChange={(value) => setNewDevice(prev => ({ ...prev, room: value }))}
            buttons={rooms.map(room => ({
              value: room.name,
              label: room.name,
              icon: room.icon || 'room',
            }))}
            style={styles.segmentedButtons}
          />

          <View style={styles.modalActions}>
            <Button
              mode="outlined"
              onPress={() => setAddDeviceVisible(false)}
              style={styles.modalButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={addDevice}
              style={styles.modalButton}
              disabled={!newDevice.name || !newDevice.room}
            >
              Add Device
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
  },
  searchBar: {
    margin: 16,
    marginBottom: 8,
  },
  roomFilter: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  roomChip: {
    marginRight: 8,
  },
  roomCard: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  roomTitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  deviceItem: {
    paddingVertical: 4,
  },
  deviceActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deviceButton: {
    marginRight: 8,
    minWidth: 50,
  },
  connectionIcon: {
    marginLeft: 4,
  },
  emptyCard: {
    margin: 16,
    elevation: 2,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyTitle: {
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: {
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default DevicesScreen;
