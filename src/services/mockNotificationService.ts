import { NotificationCategory, NotificationItem } from '@/types';
import { generateId } from '@/utils/formatters';
import { loadDataset, saveDataset } from './storage';

export const mockNotificationService = {
  listForUser(userId: string): NotificationItem[] {
    return loadDataset()
      .notifications.filter((n) => n.recipientUserId === userId || n.recipientUserId === 'ALL')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  markAsRead(notificationId: string): void {
    const dataset = loadDataset();
    saveDataset({
      ...dataset,
      notifications: dataset.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    });
  },

  markAllAsRead(userId: string): void {
    const dataset = loadDataset();
    saveDataset({
      ...dataset,
      notifications: dataset.notifications.map((n) =>
        n.recipientUserId === userId || n.recipientUserId === 'ALL' ? { ...n, isRead: true } : n
      ),
    });
  },

  createNotification(
    recipientUserId: string,
    title: string,
    message: string,
    category: NotificationCategory,
    relatedPath?: string
  ): NotificationItem {
    const dataset = loadDataset();
    const item: NotificationItem = {
      id: generateId('notif'),
      recipientUserId,
      title,
      message,
      category,
      isRead: false,
      relatedPath,
      createdAt: new Date().toISOString(),
    };
    saveDataset({
      ...dataset,
      notifications: [item, ...dataset.notifications],
    });
    return item;
  },
};
