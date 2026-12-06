import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter(
    (notification) => !notification.is_read,
  ).length;

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error("Unable to load notifications:", error);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.markNotificationRead(id);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.notification_id === id
            ? { ...notification, is_read: 1 }
            : notification,
        ),
      );
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  // Marks the notification as read and opens its related item
  const handleNotificationClick = async (notification) => {
    await markAsRead(notification.notification_id);
    setOpen(false);

    if (notification.item_id) {
      navigate(`/items/${notification.item_id}`);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex size-10 items-center justify-center rounded-full text-slate-300"
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-black/20 hover:bg-white/20 text-lg transition-colors duration-150">
          🔔
        </span>

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-lg border bg-white p-3 text-ink shadow-lg">
          <h3 className="mb-3 font-bold">Notifications</h3>

          {notifications.length === 0 ? (
            <p className="text-sm text-gray-500">No notifications yet.</p>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto">
              {notifications.map((notification) => (
                <button
                  key={notification.notification_id}
                  type="button"
                  onClick={() => handleNotificationClick(notification)}
                  className={`w-full rounded-md p-2 text-left text-sm hover:bg-gray-100 ${
                    notification.is_read ? "bg-gray-50" : "bg-amber-50"
                  }`}
                >
                  {notification.message}

                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
