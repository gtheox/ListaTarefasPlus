// src/services/notificationService.ts

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

interface TaskForNotification {
  id: string;
  title: string;
  description?: string;
  dueDate: Date;
}

// CORREÇÃO 1: Adicionamos 'as any' para forçar o TypeScript a aceitar nosso objeto.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as any), // <-- MUDANÇA AQUI
});

export async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    alert('Failed to get permission for notifications!');
    return;
  }
}

export async function scheduleTaskNotification(task: TaskForNotification) {
  await Notifications.cancelScheduledNotificationAsync(task.id);

  const now = new Date().getTime();
  const scheduledTime = task.dueDate.getTime();
  const seconds = (scheduledTime - now) / 1000;

  if (seconds > 0) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Tarefa Pendente: ${task.title}`,
        body: task.description || 'Não se esqueça de completar sua tarefa!',
        sound: 'default',
      },
      // CORREÇÃO 2: Adicionamos 'as any' aqui também.
      trigger: {
        seconds: Math.round(seconds),
      } as any, // <-- MUDANÇA AQUI
      identifier: task.id,
    });
  }
}

export async function cancelNotification(taskId: string) {
  await Notifications.cancelScheduledNotificationAsync(taskId);
}