
import { useEffect, useState } from "react";
import { notificationService } from "../servicesApi/notificationService";



// add the websocker connection later 

export function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load mock notifications
  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await notificationService.getAll();
        setNotifications(data.notifications);
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  // Mark one notification as read
  const markAsRead = async (id) => {
    try {
      const updated = await notificationService.markAsRead(id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === id ? updated : item
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      const updated = await notificationService.markAllAsRead();
      setNotifications(updated);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };
}
