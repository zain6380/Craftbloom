import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../config/business.js";
import { Bell, Close } from "../ui/Icons.jsx";
import {
  removeOrderSubscription,
  subscribeToNewAdminOrders,
} from "../../services/orderService.js";
import "../../styles/admin/admin-notifications.css";

export default function AdminOrderNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundError, setSoundError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [connectionError, setConnectionError] = useState("");
  const soundEnabledRef = useRef(false);
  const audioContextRef = useRef(null);
  const toastTimerRef = useRef(null);

  const playOrderSound = useCallback(async () => {
    if (!window.AudioContext) {
      throw new Error("This browser does not support notification audio.");
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext();
    }

    const context = audioContextRef.current;
    if (context.state === "suspended") await context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.frequency.setValueAtTime(880, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.31);
  }, []);

  useEffect(() => {
    let active = true;
    let channel;

    const handleOrder = (row) => {
      if (!active) return;
      const notification = {
        id: row.id,
        orderNumber: row.order_number,
        customerName: row.customer_name,
        total: Number(row.total),
      };

      setNotifications((current) => [notification, ...current].slice(0, 10));
      setUnreadCount((current) => current + 1);
      setToast(notification);
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setToast(null), 9000);

      if (soundEnabledRef.current) {
        playOrderSound().catch((error) => {
          if (active) setSoundError(error.message);
        });
      }
    };

    try {
      channel = subscribeToNewAdminOrders(
        handleOrder,
        (message) => {
          if (active) setConnectionError(message);
        },
        (status) => {
          if (active) {
            setConnectionStatus(status.toLowerCase());
            if (status === "SUBSCRIBED") setConnectionError("");
          }
        }
      );
    } catch (error) {
      setConnectionStatus("error");
      setConnectionError(error.message);
    }

    return () => {
      active = false;
      window.clearTimeout(toastTimerRef.current);
      removeOrderSubscription(channel).catch((error) => {
        console.error("Could not close the order notification subscription:", error);
      });
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close().catch((error) => {
          console.error("Could not close notification audio:", error);
        });
      }
    };
  }, [playOrderSound]);

  const handleSoundToggle = async () => {
    if (soundEnabledRef.current) {
      soundEnabledRef.current = false;
      setSoundEnabled(false);
      setSoundError("");
      return;
    }

    try {
      await playOrderSound();
      soundEnabledRef.current = true;
      setSoundEnabled(true);
      setSoundError("");
    } catch (error) {
      setSoundError(error.message);
    }
  };

  const togglePanel = () => {
    const nextOpen = !isOpen;
    setIsOpen(nextOpen);
    if (nextOpen) setUnreadCount(0);
  };

  return (
    <div className="admin-notifications">
      <button
        className="admin-notifications__button"
        type="button"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-controls="admin-notifications-panel"
        onClick={togglePanel}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="admin-notifications__count" aria-hidden="true">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          className="admin-notifications__panel"
          id="admin-notifications-panel"
          aria-label="Order notifications"
        >
          <div className="admin-notifications__heading">
            <div>
              <strong>Order notifications</strong>
              <small
                className={`admin-notifications__connection admin-notifications__connection--${connectionStatus}`}
              >
                <span aria-hidden="true" />
                {connectionStatus === "subscribed"
                  ? "Live alerts connected"
                  : connectionStatus === "error" ||
                      connectionStatus === "channel_error" ||
                      connectionStatus === "timed_out"
                    ? "Live alerts unavailable"
                    : "Connecting to live alerts"}
              </small>
            </div>
            <button
              type="button"
              className="admin-notifications__close"
              aria-label="Close notifications"
              onClick={() => setIsOpen(false)}
            >
              <Close size={17} />
            </button>
          </div>

          {(connectionError || soundError) && (
            <p className="admin-notifications__error" role="status">
              {connectionError || soundError}
            </p>
          )}

          <button
            type="button"
            className="admin-notifications__sound"
            onClick={handleSoundToggle}
          >
            {soundEnabled ? "Turn order sound off" : "Enable order sound"}
          </button>
          <p className="admin-notifications__sound-note">
            Sound is off until enabled here in this browser session.
          </p>

          <div className="admin-notifications__list">
            {notifications.length ? (
              notifications.map((notification) => (
                <Link
                  className="admin-notifications__item"
                  key={notification.id}
                  to="/admin/orders"
                  onClick={() => setIsOpen(false)}
                >
                  <span className="admin-notifications__dot" aria-hidden="true" />
                  <span>
                    <strong>{notification.orderNumber}</strong>
                    <small>
                      {notification.customerName} · {formatPrice(notification.total)}
                    </small>
                  </span>
                </Link>
              ))
            ) : (
              <p className="admin-notifications__empty">
                New orders received while you are here will show up in this list.
              </p>
            )}
          </div>

          <Link
            className="admin-notifications__all"
            to="/admin/orders"
            onClick={() => setIsOpen(false)}
          >
            View all orders
          </Link>
        </section>
      )}

      {toast && (
        <div className="admin-order-toast" role="status" aria-live="polite">
          <Link
            to="/admin/orders"
            className="admin-order-toast__copy"
            onClick={() => setToast(null)}
          >
            <strong>New order received</strong>
            <span>
              {toast.orderNumber} · {toast.customerName} · {formatPrice(toast.total)}
            </span>
          </Link>
          <button
            type="button"
            className="admin-order-toast__close"
            aria-label="Dismiss new order notification"
            onClick={() => setToast(null)}
          >
            <Close size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
