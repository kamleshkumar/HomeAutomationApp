import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  FAB,
  Chip,
  Avatar,
  List,
  Divider,
  Text,
  useTheme,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Device, Room, Scene } from '../types';
import StorageService from '../services/StorageService';

const HomeScreen: React.FC = () => {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [favoriteDevices, setFavoriteDevices] = useState<Device[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [quickActions, setQuickActions] = useState<any[]>([]);
  const [recentTasks, setRecentTasks] = useState<any[]>([]);
  const [recentNotes, setRecentNotes] = useState<any[]>([]);
  const [recentLinks, setRecentLinks] = useState<any[]>([]);

  // Load data on mount and when screen comes into focus
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    try {
      // Load real data from storage
      const [tasksData, notesData, linksData] = await Promise.all([
        StorageService.getTasks(),
        StorageService.getNotes(),
        StorageService.getLinks(),
      ]);

      // Get recent items (last 3 of each)
      setRecentTasks(tasksData.slice(-3).reverse());
      setRecentNotes(notesData.slice(-3).reverse());
      setRecentLinks(linksData.slice(-3).reverse());

      console.log('Dashboard data loaded:', {
        tasks: tasksData.length,
        notes: notesData.length,
        links: linksData.length,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }

    // Mock rooms
    const mockRooms: Room[] = [
      {
        id: '1',
        name: 'Living Room',
        devices: ['device1', 'device2'],
        color: '#FF6B6B',
        icon: 'sofa',
      },
      {
        id: '2',
        name: 'Bedroom',
        devices: ['device3', 'device4'],
        color: '#4ECDC4',
        icon: 'bed',
      },
      {
        id: '3',
        name: 'Kitchen',
        devices: ['device5'],
        color: '#45B7D1',
        icon: 'stove',
      },
    ];

    // Mock favorite devices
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
    ];

    // Mock scenes
    const mockScenes: Scene[] = [
      {
        id: 'scene1',
        name: 'Movie Mode',
        description: 'Dim lights, close curtains',
        devices: [
          {
            deviceId: 'device1',
            commands: [
              { type: 'brightness', value: 20 },
            ],
          },
          {
            deviceId: 'device2',
            commands: [
              { type: 'position', value: 0 },
            ],
          },
        ],
        isActive: false,
        createdAt: new Date(),
      },
      {
        id: 'scene2',
        name: 'Good Morning',
        description: 'Open curtains, bright lights',
        devices: [
          {
            deviceId: 'device1',
            commands: [
              { type: 'on' },
              { type: 'brightness', value: 100 },
            ],
          },
          {
            deviceId: 'device2',
            commands: [
              { type: 'position', value: 100 },
            ],
          },
        ],
        isActive: false,
        createdAt: new Date(),
      },
    ];

    setRooms(mockRooms);
    setFavoriteDevices(mockDevices);
    setScenes(mockScenes);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const toggleDevice = (deviceId: string) => {
    setFavoriteDevices(prev =>
      prev.map(device =>
        device.id === deviceId
          ? { ...device, status: { ...device.status, isOn: !device.status.isOn } }
          : device
      )
    );
  };

  const activateScene = (sceneId: string) => {
    setScenes(prev =>
      prev.map(scene =>
        scene.id === sceneId
          ? { ...scene, isActive: !scene.isActive }
          : scene
      )
    );
  };

  const renderDeviceTile = (device: Device) => (
    <Card key={device.id} style={styles.deviceCard}>
      <Card.Content style={styles.deviceContent}>
        <View style={styles.deviceHeader}>
          <Icon
            name={getDeviceIcon(device.type)}
            size={24}
            color={device.status.isOn ? theme.colors.primary : theme.colors.disabled}
          />
          <Text style={styles.deviceName}>{device.name}</Text>
        </View>
        
        <View style={styles.deviceControls}>
          <Button
            mode={device.status.isOn ? 'contained' : 'outlined'}
            onPress={() => toggleDevice(device.id)}
            style={styles.deviceButton}
          >
            {device.status.isOn ? 'ON' : 'OFF'}
          </Button>
          
          {device.capabilities.dim && device.status.brightness !== undefined && (
            <Text style={styles.brightnessText}>
              {device.status.brightness}%
            </Text>
          )}
          
          {device.capabilities.curtain && device.status.position !== undefined && (
            <Text style={styles.positionText}>
              {device.status.position}%
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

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

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome Section */}
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title>Welcome Home!</Title>
            <Paragraph>Control your smart devices and automate your life</Paragraph>
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Quick Actions</Title>
            <View style={styles.quickActions}>
              <Button
                mode="contained"
                icon="lightbulb"
                onPress={() => {}}
                style={styles.quickActionButton}
              >
                All Lights
              </Button>
              <Button
                mode="outlined"
                icon="curtains"
                onPress={() => {}}
                style={styles.quickActionButton}
              >
                All Curtains
              </Button>
              <Button
                mode="outlined"
                icon="fan"
                onPress={() => {}}
                style={styles.quickActionButton}
              >
                All Fans
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Favorite Devices */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Favorite Devices</Title>
            <View style={styles.devicesGrid}>
              {favoriteDevices.map(renderDeviceTile)}
            </View>
          </Card.Content>
        </Card>

        {/* Scenes */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Scenes</Title>
            {scenes.map(scene => (
              <List.Item
                key={scene.id}
                title={scene.name}
                description={scene.description}
                left={props => (
                  <List.Icon
                    {...props}
                    icon={scene.isActive ? 'play-circle' : 'play-circle-outline'}
                    color={scene.isActive ? theme.colors.primary : theme.colors.disabled}
                  />
                )}
                right={props => (
                  <Button
                    mode={scene.isActive ? 'contained' : 'outlined'}
                    onPress={() => activateScene(scene.id)}
                    style={styles.sceneButton}
                  >
                    {scene.isActive ? 'Active' : 'Activate'}
                  </Button>
                )}
                style={styles.sceneItem}
              />
            ))}
          </Card.Content>
        </Card>

        {/* Rooms Overview */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Rooms</Title>
            {rooms.map(room => (
              <List.Item
                key={room.id}
                title={room.name}
                description={`${room.devices.length} devices`}
                left={props => (
                  <Avatar.Icon
                    {...props}
                    icon={room.icon || 'room'}
                    style={{ backgroundColor: room.color }}
                  />
                )}
                right={props => (
                  <Icon {...props} name="chevron-right" size={24} />
                )}
                style={styles.roomItem}
              />
            ))}
          </Card.Content>
        </Card>

        {/* Recent Tasks */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Recent Tasks</Title>
            {recentTasks.length === 0 ? (
              <Text style={styles.emptyText}>No tasks yet</Text>
            ) : (
              recentTasks.map((task, index) => (
                <List.Item
                  key={task.id || index}
                  title={task.title}
                  description={task.description || `Due: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}`}
                  left={props => (
                    <List.Icon
                      {...props}
                      icon={task.completed ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
                      color={task.completed ? '#4CAF50' : theme.colors.primary}
                    />
                  )}
                  right={props => (
                    <Chip
                      mode="outlined"
                      style={[
                        styles.priorityChip,
                        task.priority === 'high' && styles.highPriority,
                        task.priority === 'medium' && styles.mediumPriority,
                        task.priority === 'low' && styles.lowPriority,
                      ]}
                    >
                      {task.priority}
                    </Chip>
                  )}
                  style={styles.listItem}
                />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Recent Notes */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Recent Notes</Title>
            {recentNotes.length === 0 ? (
              <Text style={styles.emptyText}>No notes yet</Text>
            ) : (
              recentNotes.map((note, index) => (
                <List.Item
                  key={note.id || index}
                  title={note.title}
                  description={note.comment || `Created: ${note.createdAt ? new Date(note.createdAt).toLocaleDateString() : 'Unknown'}`}
                  left={props => (
                    <List.Icon
                      {...props}
                      icon="note-text"
                      color={theme.colors.primary}
                    />
                  )}
                  style={styles.listItem}
                />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Recent Links */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Recent Links</Title>
            {recentLinks.length === 0 ? (
              <Text style={styles.emptyText}>No links yet</Text>
            ) : (
              recentLinks.map((link, index) => (
                <List.Item
                  key={link.id || index}
                  title={link.title}
                  description={link.description || `${link.urls?.length || 0} URLs`}
                  left={props => (
                    <List.Icon
                      {...props}
                      icon="link"
                      color={theme.colors.primary}
                    />
                  )}
                  style={styles.listItem}
                />
              ))
            )}
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Voice Command FAB */}
      <FAB
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        icon="microphone"
        onPress={() => {
          // TODO: Implement voice command
          console.log('Voice command pressed');
        }}
      />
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
  welcomeCard: {
    margin: 16,
    elevation: 4,
  },
  sectionCard: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  quickActionButton: {
    marginVertical: 4,
    minWidth: 100,
  },
  devicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  deviceCard: {
    width: '48%',
    marginBottom: 8,
  },
  deviceContent: {
    padding: 12,
  },
  deviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  deviceName: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  deviceControls: {
    alignItems: 'center',
  },
  deviceButton: {
    marginBottom: 4,
    minWidth: 60,
  },
  brightnessText: {
    fontSize: 12,
    color: '#666',
  },
  positionText: {
    fontSize: 12,
    color: '#666',
  },
  sceneItem: {
    paddingVertical: 4,
  },
  sceneButton: {
    alignSelf: 'center',
  },
  roomItem: {
    paddingVertical: 4,
  },
  listItem: {
    paddingVertical: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
  priorityChip: {
    marginLeft: 8,
  },
  highPriority: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  mediumPriority: {
    backgroundColor: '#fff3e0',
    borderColor: '#ff9800',
  },
  lowPriority: {
    backgroundColor: '#e8f5e8',
    borderColor: '#4caf50',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default HomeScreen;
