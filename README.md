# Home Automation App

A comprehensive React Native mobile application for controlling smart home devices through Bluetooth (BLE + Classic) and Wi-Fi using ESP32 units as receivers/controllers. The app works both offline (local direct Wi-Fi/Bluetooth) and online (sync & cloud features via Supabase).

## Features

### 🏠 Core Functionality
- **Device Control**: Control various smart devices (lights, curtains, fans, sensors)
- **Room Management**: Organize devices by rooms with visual grouping
- **Scenes**: Create and execute device combinations (e.g., "Movie Mode", "Good Morning")
- **Automation**: Set up rules and schedules for automatic device control
- **Voice Commands**: Control devices using natural language voice commands

### 📱 User Interface
- **Dashboard**: Alexa-like home screen with quick actions and device overview
- **Device Management**: Add, configure, and control individual devices
- **Task Management**: Create and manage home maintenance tasks
- **Reminders**: Set up recurring reminders for device maintenance
- **Notes**: Store important information about your setup

### 🔧 Technical Features
- **Offline-First**: Works without internet connection
- **Multi-Protocol Support**: Bluetooth (BLE + Classic) and Wi-Fi connectivity
- **ESP32 Integration**: Designed to work with ESP32-based controllers
- **Supabase Ready**: Cloud sync, authentication, and real-time features
- **Voice Recognition**: Local and cloud-based voice command processing

## Screenshots

### Dashboard
- Welcome section with quick overview
- Favorite devices with on/off controls
- Quick actions for common tasks
- Room overview with device counts
- Voice command FAB

### Devices
- Room-based device grouping
- Search and filter functionality
- Device status indicators
- Add new device wizard
- Device connectivity status

### More
- Task management with priorities
- Reminder system with scheduling
- Notes with tagging
- App settings and configuration

## Device Types Supported

- **Bulbs**: Dimmable smart lights
- **Sockets**: Smart power outlets
- **Curtains**: Motorized curtain controls
- **Fans**: Smart fans with speed control
- **RGB LED Strips**: Color-changing LED strips
- **IR Remotes**: Infrared remote controls
- **Sensors**: Motion, temperature, humidity sensors
- **Custom**: User-defined device types

## Installation

### Prerequisites
- Node.js (>= 18)
- React Native CLI
- Android Studio / Xcode
- ESP32 development board (for device control)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HomeAutomationApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup** (iOS only)
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Run the app**
   ```bash
   # Android
   npm run android
   
   # iOS
   npm run ios
   ```

## Configuration

### ESP32 Setup

1. **Flash ESP32 with Home Automation firmware**
   - Download ESP32 firmware from the firmware repository
   - Flash using ESP-IDF or Arduino IDE

2. **Configure ESP32**
   - Set up WiFi credentials
   - Configure device pins and capabilities
   - Set device name and ID

3. **Add to App**
   - Use the "Add Device" feature in the app
   - Select device type and configure commands
   - Test connectivity

### Voice Commands

The app supports natural language voice commands:

- "Turn on living room light"
- "Set bedroom curtain to 40%"
- "Turn off kitchen light"
- "Set fan to speed 3"
- "Open all curtains"

### Automation Rules

Create automation rules with triggers:
- **Time-based**: Daily, weekly, monthly schedules
- **Sensor-based**: Motion, temperature, humidity thresholds
- **Device-based**: When other devices change state
- **Voice-triggered**: Custom voice commands

## Architecture

### Frontend
- **React Native**: Cross-platform mobile development
- **React Native Paper**: Material Design UI components
- **React Navigation**: Screen navigation and routing
- **TypeScript**: Type-safe development

### Services
- **DeviceService**: Device management and control
- **VoiceService**: Voice command processing
- **StorageService**: Local data persistence
- **SupabaseService**: Cloud sync and authentication (future)

### Data Models
- **Device**: Smart device configuration and status
- **Room**: Room organization and grouping
- **Scene**: Device combination presets
- **Automation**: Rule-based automation
- **Task/Reminder/Note**: Productivity features

## Development

### Project Structure
```
src/
├── components/     # Reusable UI components
├── screens/        # Main app screens
├── services/       # Business logic and API calls
├── types/          # TypeScript type definitions
├── utils/          # Utility functions
└── hooks/          # Custom React hooks
```

### Key Components

#### HomeScreen
- Dashboard with device overview
- Quick actions and scenes
- Room navigation

#### DevicesScreen
- Device list with room grouping
- Search and filter functionality
- Add device wizard

#### MoreScreen
- Task management
- Reminder system
- Notes and settings

### Adding New Features

1. **New Device Type**
   - Add to `DeviceType` in `types/index.ts`
   - Update `DeviceService` with capabilities
   - Add UI components in `DevicesScreen`

2. **New Voice Command**
   - Add pattern to `VoiceService`
   - Update command parsing logic
   - Test with voice recognition

3. **New Automation Trigger**
   - Extend `AutomationTrigger` type
   - Implement trigger logic
   - Add UI for configuration

## Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### Manual Testing
- Test device connectivity
- Verify voice commands
- Check automation rules
- Test offline functionality

## Deployment

### Android
1. Generate signed APK
2. Test on target devices
3. Upload to Google Play Store

### iOS
1. Archive app in Xcode
2. Upload to App Store Connect
3. Submit for review

## Troubleshooting

### Common Issues

1. **Device Not Connecting**
   - Check ESP32 firmware
   - Verify WiFi credentials
   - Test network connectivity

2. **Voice Commands Not Working**
   - Check microphone permissions
   - Verify voice recognition setup
   - Test with simple commands

3. **App Crashes**
   - Check device compatibility
   - Review error logs
   - Update dependencies

### Debug Mode
Enable debug logging:
```javascript
// In App.tsx
console.log('Debug mode enabled');
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

- **Documentation**: [Wiki](link-to-wiki)
- **Issues**: [GitHub Issues](link-to-issues)
- **Discussions**: [GitHub Discussions](link-to-discussions)

## Roadmap

### Version 1.1
- [ ] Supabase integration
- [ ] Cloud sync
- [ ] User authentication
- [ ] Real-time updates

### Version 1.2
- [ ] Advanced automation
- [ ] Energy monitoring
- [ ] Device analytics
- [ ] Multi-user support

### Version 1.3
- [ ] AI-powered suggestions
- [ ] Advanced voice recognition
- [ ] Integration with smart speakers
- [ ] Mobile app widgets

---

Built with ❤️ using React Native and ESP32
