

// change it ot the fetch form the backend


export const notificationData = [
  {
    id: "notification-001",
    type: "BOOKING",
    title: "Booking accepted",
    message: "Ahmed accepted your electrical repair booking.",
    referenceId: "BK-2391",
    isRead: false,
    createdAt: "2026-11-06T20:30:00",
  },
  {
    id: "notification-002",
    type: "MESSAGE",
    title: "New message from Ahmed",
    message: "I am about 8 minutes away.",
    referenceId: "conversation-001",
    isRead: false,
    createdAt: "2026-11-06T20:22:00",
  },
  {
    id: "notification-003",
    type: "BOOKING",
    title: "Booking completed",
    message: "Your electrical repair booking has been completed.",
    referenceId: "BK-2388",
    isRead: true,
    createdAt: "2026-11-05T14:00:00",
  },
];



let notifications = [...notificationData];

export const notificationService = {
  
  async getAll() {
    return {
      notifications: [...notifications],
    };
  },

  async markAsRead(id) {
    notifications = notifications.map((notification) =>
      notification.id === id
        ? { ...notification, isRead: true }
        : notification
    );

    return notifications.find(
      (notification) => notification.id === id
    );
  },

  async markAllAsRead() {
    notifications = notifications.map((notification) => ({
      ...notification,
      isRead: true,
    }));

    return [...notifications];
  },
};