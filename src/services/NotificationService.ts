import { Platform, Alert, PermissionsAndroid } from 'react-native';
import notifee, { AndroidImportance, AndroidStyle, TriggerType, EventType } from '@notifee/react-native';
import Toast from 'react-native-toast-message';

class NotificationService {
  configure = async () => {
    try {
      await this.requestPermissions();
      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'reminders',
          name: 'Reminders',
          importance: AndroidImportance.HIGH,
          sound: 'default',
          vibration: true,
        });
      }

      // Set up notification action listeners
      notifee.onBackgroundEvent(async ({ type, detail }) => {
        if (type === EventType.ACTION_PRESS) {
          const actionId = (detail as any).actionId;
          const notification = (detail as any).notification;
          if (actionId && notification?.id) {
            await this.handleNotificationAction(actionId, notification.id);
          }
        }
      });

      notifee.onForegroundEvent(({ type, detail }) => {
        if (type === EventType.ACTION_PRESS) {
          const actionId = (detail as any).actionId;
          const notification = (detail as any).notification;
          if (actionId && notification?.id) {
            this.handleNotificationAction(actionId, notification.id);
          }
        }
      });

      console.log('NotificationService configured successfully');
    } catch (error) {
      console.error('Error configuring NotificationService:', error);
    }
  };

  requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Notification Permission',
            message: 'This app needs notification permission to send reminders.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission granted');
        } else {
          console.log('Notification permission denied');
        }
      } catch (err) {
        console.warn('Error requesting notification permission:', err);
      }
    }
  };

  showNotification = async (title: string, message: string, notificationId?: string) => {
    try {
      // Display notification using Notifee
      await notifee.displayNotification({
        id: notificationId,
        title: title,
        body: message,
        android: {
          channelId: 'reminders',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          actions: [
            {
              title: 'Snooze 5min',
              pressAction: {
                id: 'snooze_5',
              },
            },
            {
              title: 'Snooze 15min',
              pressAction: {
                id: 'snooze_15',
              },
            },
            {
              title: 'Snooze 1hr',
              pressAction: {
                id: 'snooze_60',
              },
            },
          ],
        },
      });

      // Also show toast as backup
      Toast.show({
        type: 'success',
        text1: title,
        text2: message,
        position: 'top',
      });
    } catch (error) {
      console.error('Error showing notification:', error);
      // Fallback to Alert
      Alert.alert(title, message);
    }
  };

  scheduleTaskReminder = async (task: any) => {
    if (task.reminder && task.reminder.enabled && task.reminder.date && task.reminder.time) {
      const scheduledDate = new Date(task.reminder.date);
      const timeDate = new Date(task.reminder.time);
      scheduledDate.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);

      // Check if the scheduled time is in the future
      const now = new Date();
      if (scheduledDate <= now) {
        console.log('Scheduled time is in the past, skipping notification:', scheduledDate);
        return;
      }

      try {
        await notifee.createTriggerNotification(
          {
            id: `task_${task.id}`,
            title: `Task Reminder: ${task.title}`,
            body: task.description || 'You have a task due!',
            android: {
              channelId: 'reminders',
              importance: AndroidImportance.HIGH,
              pressAction: {
                id: 'default',
              },
              actions: [
                {
                  title: 'Snooze 5min',
                  pressAction: {
                    id: 'snooze_5',
                  },
                },
                {
                  title: 'Snooze 15min',
                  pressAction: {
                    id: 'snooze_15',
                  },
                },
                {
                  title: 'Snooze 1hr',
                  pressAction: {
                    id: 'snooze_60',
                  },
                },
              ],
            },
          },
          {
            type: TriggerType.TIMESTAMP,
            timestamp: scheduledDate.getTime(),
            alarmManager: true,
          }
        );
        console.log(`Task reminder scheduled for: ${scheduledDate}`);
      } catch (error) {
        console.error('Error scheduling task reminder:', error);
      }
    }
  };

  scheduleNoteReminder = async (note: any) => {
    if (note.reminder && note.reminder.enabled && note.reminder.date && note.reminder.time) {
      const scheduledDate = new Date(note.reminder.date);
      const timeDate = new Date(note.reminder.time);
      scheduledDate.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);

      // Check if the scheduled time is in the future
      const now = new Date();
      if (scheduledDate <= now) {
        console.log('Scheduled time is in the past, skipping notification:', scheduledDate);
        return;
      }

      try {
        await notifee.createTriggerNotification(
          {
            id: `note_${note.id}`,
            title: `Note Reminder: ${note.title}`,
            body: note.comment || 'You have a note reminder!',
            android: {
              channelId: 'reminders',
              importance: AndroidImportance.HIGH,
              pressAction: {
                id: 'default',
              },
              actions: [
                {
                  title: 'Snooze 5min',
                  pressAction: {
                    id: 'snooze_5',
                  },
                },
                {
                  title: 'Snooze 15min',
                  pressAction: {
                    id: 'snooze_15',
                  },
                },
                {
                  title: 'Snooze 1hr',
                  pressAction: {
                    id: 'snooze_60',
                  },
                },
              ],
            },
          },
          {
            type: TriggerType.TIMESTAMP,
            timestamp: scheduledDate.getTime(),
            alarmManager: true,
          }
        );
        console.log(`Note reminder scheduled for: ${scheduledDate}`);
      } catch (error) {
        console.error('Error scheduling note reminder:', error);
      }
    }
  };

  scheduleNotification = async (title: string, message: string, date: Date) => {
    try {
      await notifee.createTriggerNotification(
        {
          title: title,
          body: message,
          android: {
            channelId: 'reminders',
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: date.getTime(),
          alarmManager: true,
        }
      );
      console.log(`Notification scheduled for: ${date}`);
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  scheduleRecurringNotification = async (
    title: string,
    message: string,
    date: Date,
    recurring: 'daily' | 'weekly' | 'monthly'
  ) => {
    try {
      let trigger: any = {
        type: TriggerType.TIMESTAMP,
        timestamp: date.getTime(),
        alarmManager: true,
      };

      // Add repeat configuration
      if (recurring === 'daily') {
        trigger.repeatFrequency = 'DAILY';
      } else if (recurring === 'weekly') {
        trigger.repeatFrequency = 'WEEKLY';
      } else if (recurring === 'monthly') {
        trigger.repeatFrequency = 'MONTHLY';
      }

      await notifee.createTriggerNotification(
        {
          title: title,
          body: message,
          android: {
            channelId: 'reminders',
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },
        },
        trigger
      );
      console.log(`Recurring notification scheduled for: ${date} (${recurring})`);
    } catch (error) {
      console.error('Error scheduling recurring notification:', error);
    }
  };

  cancelNotification = async (notificationId: string) => {
    try {
      await notifee.cancelNotification(notificationId);
      console.log(`Notification cancelled: ${notificationId}`);
    } catch (error) {
      console.error('Error cancelling notification:', error);
    }
  };

  cancelAllNotifications = async () => {
    try {
      await notifee.cancelAllNotifications();
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling all notifications:', error);
    }
  };

  snoozeNotification = async (notificationId: string, minutes: number) => {
    try {
      const snoozeTime = new Date();
      snoozeTime.setMinutes(snoozeTime.getMinutes() + minutes);
      
      await notifee.createTriggerNotification(
        {
          id: `${notificationId}_snooze`,
          title: 'Snoozed Reminder',
          body: 'Your reminder has been snoozed',
          android: {
            channelId: 'reminders',
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
            actions: [
              {
                title: 'Snooze 5min',
                pressAction: {
                  id: 'snooze_5',
                },
              },
              {
                title: 'Snooze 15min',
                pressAction: {
                  id: 'snooze_15',
                },
              },
              {
                title: 'Snooze 1hr',
                pressAction: {
                  id: 'snooze_60',
                },
              },
            ],
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: snoozeTime.getTime(),
          alarmManager: true,
        }
      );
      console.log(`Notification snoozed for ${minutes} minutes`);
    } catch (error) {
      console.error('Error snoozing notification:', error);
    }
  };

  handleNotificationAction = async (actionId: string, notificationId: string) => {
    try {
      switch (actionId) {
        case 'snooze_5':
          await this.snoozeNotification(notificationId, 5);
          break;
        case 'snooze_15':
          await this.snoozeNotification(notificationId, 15);
          break;
        case 'snooze_60':
          await this.snoozeNotification(notificationId, 60);
          break;
        default:
          console.log('Default notification action');
      }
    } catch (error) {
      console.error('Error handling notification action:', error);
    }
  };

  testNotification = async () => {
    try {
      await this.showNotification(
        'Test Notification',
        'This is a test notification from Home Automation App!',
        'test_notification'
      );
      console.log('Test notification sent successfully');
    } catch (error) {
      console.error('Error sending test notification:', error);
    }
  };
}

export default new NotificationService();
