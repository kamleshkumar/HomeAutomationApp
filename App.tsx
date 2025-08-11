/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { StatusBar, useColorScheme } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Toast from 'react-native-toast-message';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import DevicesScreen from './src/screens/DevicesScreen';
import TaskScreen from './src/screens/TaskScreen';
import MoreScreen from './src/screens/MoreScreen';

const Tab = createBottomTabNavigator();

// Custom theme
const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2196F3',
    accent: '#03DAC6',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#212121',
    onSurface: '#212121',
    disabled: '#BDBDBD',
    placeholder: '#9E9E9E',
    backdrop: 'rgba(0, 0, 0, 0.5)',
  },
};

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <StatusBar 
          barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
          backgroundColor={theme.colors.primary}
        />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
              let iconName;

                                   if (route.name === 'Home') {
                       iconName = focused ? 'home' : 'home-outline';
                     } else if (route.name === 'Devices') {
                       iconName = focused ? 'devices' : 'devices-group';
                     } else if (route.name === 'Task') {
                       iconName = focused ? 'checkbox-marked-circle' : 'checkbox-marked-circle-outline';
                     } else if (route.name === 'More') {
                       iconName = focused ? 'dots-horizontal' : 'dots-horizontal';
                     }

              return <Icon name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: theme.colors.primary,
            tabBarInactiveTintColor: theme.colors.disabled,
            tabBarStyle: {
              backgroundColor: theme.colors.surface,
              borderTopColor: theme.colors.disabled,
            },
            headerStyle: {
              backgroundColor: theme.colors.primary,
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          })}
        >
                           <Tab.Screen
                   name="Home"
                   component={HomeScreen}
                   options={{ title: 'Dashboard' }}
                 />
                 <Tab.Screen
                   name="Devices"
                   component={DevicesScreen}
                   options={{ title: 'Devices' }}
                 />
                 <Tab.Screen
                   name="Task"
                   component={TaskScreen}
                   options={({ navigation }) => ({ 
                     title: 'Task',
                     headerRight: () => (
                       <Icon 
                         name="plus" 
                         size={24} 
                         color="#fff" 
                         style={{ marginRight: 16 }}
                         onPress={() => {
                           navigation.setParams({ showAddMenu: true });
                         }}
                       />
                     )
                   })}
                 />
                 <Tab.Screen
                   name="More"
                   component={MoreScreen}
                   options={{ title: 'More' }}
                 />
        </Tab.Navigator>
        <Toast />
      </NavigationContainer>
    </PaperProvider>
  );
}

export default App;
