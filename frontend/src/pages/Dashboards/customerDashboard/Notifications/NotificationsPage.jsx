
import { useState } from "react";
import { Bell, ChevronRight, Settings } from "lucide-react";
import { useNotifications } from "./hooks/useNotifications";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";


function NotificationsPage({navigate, notifications, loading, markAsRead, markAllAsRead}) {
  
    const [active, setActive] = useState("All");


    const categories = [
        "All",
        "Bookings",
        "Messages",
        "Payments",
        "Reviews",
        "Account",
    ];

    const categoryTypes = {
        Bookings: "BOOKING",
        Messages: "MESSAGE",
        Payments: "PAYMENT",
        Reviews: "REVIEW",
        Account: "ACCOUNT",
    };

    const visible = notifications.filter(
        (notification) =>
        active === "All" ||
        notification.type === categoryTypes[active]
    );

    const open = (notification) => {
        switch (notification.type) {
        case "BOOKING":
            navigate("bookings");
            break;

        case "MESSAGE":
            navigate("messages");
            break;

        case "PAYMENT":
            navigate("spending");
            break;

        case "REVIEW":
            navigate("feedback");
            break;

        case "ACCOUNT":
            navigate("settings");
            break;

        default:
            break;
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            await markAsRead(notification.id);
        }
        open(notification);
    };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about bookings, messages, payments and your account."
        action={
          <div className="flex gap-2">
            <Button onClick={markAllAsRead}>
              Mark All as Read
            </Button>

            <Button onClick={() => navigate("settings")}>
              <Settings size={13} /> Preferences
            </Button>
          </div>
        }
      />

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {categories.map((item) => (
          <button
            key={item}
            onClick={() => setActive(item)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              active === item
                ? "bg-white !text-teal-700 shadow-sm"
                : "!text-slate-500"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        {loading ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Loading notifications...
          </p>
        ) : visible.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            No notifications found.
          </p>
        ) : (
          visible.map((notification) => (
            <button
              key={notification.id}
              onClick={() => handleNotificationClick(notification)}
              className={`flex w-full items-center gap-4 border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${
                notification.isRead ? "" : "bg-teal-50/40"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  notification.isRead
                    ? "bg-slate-100 text-slate-500"
                    : "bg-teal-100 text-teal-700"
                }`}
              >
                <Bell size={17} />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <b className="text-sm">
                    {notification.title}
                  </b>

                  {!notification.isRead && (
                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {notification.message}
                </p>

                <span className="mt-1 block text-[10px] text-slate-400">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </div>

              <ChevronRight size={16} className="text-slate-300" />
            </button>
          ))
        )}
      </div>
    </div>
  );
}

export default NotificationsPage;
