import { useCallback, useEffect, useRef, useState } from "react";
import AdminLoader from "../../components/admin/AdminLoader.jsx";
import Button from "../../components/ui/Button.jsx";
import { formatPrice } from "../../config/business.js";
import {
  getAdminOrders,
  removeOrderSubscription,
  sendOrderConfirmation,
  subscribeToAdminOrders,
  updateAdminOrderStatus,
} from "../../services/orderService.js";
import "../../styles/admin/admin-orders.css";

const statuses = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown date"
    : new Intl.DateTimeFormat("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState("");
  const [sendingConfirmationId, setSendingConfirmationId] = useState("");
  const [error, setError] = useState("");
  const [realtimeStatus, setRealtimeStatus] = useState("connecting");
  const isMounted = useRef(true);

  const loadOrders = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError("");

    try {
      const result = await getAdminOrders();
      if (isMounted.current) setOrders(result);
    } catch (loadError) {
      if (isMounted.current) setError(loadError.message);
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    loadOrders(true);

    let channel;
    try {
      channel = subscribeToAdminOrders(
        () => loadOrders(),
        (message) => {
          if (isMounted.current) {
            setError(`Live order updates: ${message}`);
          }
        },
        (status) => {
          if (isMounted.current) setRealtimeStatus(status.toLowerCase());
        }
      );
    } catch (subscriptionError) {
      setError(subscriptionError.message);
      setRealtimeStatus("error");
    }

    return () => {
      isMounted.current = false;
      removeOrderSubscription(channel).catch((removeError) => {
        console.error("Could not close the live order subscription:", removeError);
      });
    };
  }, [loadOrders]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const handleSendConfirmation = async (orderId) => {
    setSendingConfirmationId(orderId);
    setError("");
    try {
      const result = await sendOrderConfirmation(orderId);
      if (isMounted.current) {
        setOrders((current) =>
          current.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  whatsappConfirmationStartedAt: null,
                  whatsappConfirmationSentAt:
                    result.sentAt ?? item.whatsappConfirmationSentAt,
                  whatsappConfirmationError: null,
                }
              : item
          )
        );
      }
    } catch (sendError) {
      if (isMounted.current) {
        setOrders((current) =>
          current.map((item) =>
            item.id === orderId
              ? {
                  ...item,
                  whatsappConfirmationStartedAt: null,
                  whatsappConfirmationError: sendError.message,
                }
              : item
          )
        );
        setError(
          `Order is confirmed, but WhatsApp could not be sent: ${sendError.message}`
        );
      }
    } finally {
      if (isMounted.current) setSendingConfirmationId("");
    }
  };

  const handleStatusChange = async (order, status) => {
    setSavingOrderId(order.id);
    setError("");
    try {
      await updateAdminOrderStatus(order.id, status);
      if (isMounted.current) {
        setOrders((current) =>
          current.map((item) =>
            item.id === order.id ? { ...item, status } : item
          )
        );
      }
      if (status === "confirmed") {
        await handleSendConfirmation(order.id);
      }
    } catch (updateError) {
      if (isMounted.current) setError(updateError.message);
    } finally {
      if (isMounted.current) setSavingOrderId("");
    }
  };

  const newOrders = orders.filter((order) => order.status === "new").length;
  const activeOrders = orders.filter(
    (order) => !["delivered", "cancelled"].includes(order.status)
  ).length;

  return (
    <div className="admin-page admin-orders-page">
      <header className="admin-page__heading">
        <div>
          <span className="admin-eyebrow">Storefront activity</span>
          <h1>Orders</h1>
          <p>Review customer requests and keep each order status up to date.</p>
        </div>
        <Button
          disabled={loading || refreshing}
          onClick={handleRefresh}
          variant="secondary"
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </Button>
      </header>

      {error && (
        <div className="admin-alert admin-alert--error" role="alert">
          <p>{error}</p>
          <Button onClick={() => loadOrders(true)} size="sm" variant="secondary">
            Try again
          </Button>
        </div>
      )}

      <section className="admin-stat-grid admin-orders__stats" aria-label="Order summary">
        <article className="admin-stat-card admin-stat-card--rose">
          <span>New orders</span>
          <strong>{loading ? "—" : newOrders}</strong>
          <small>Waiting for admin review</small>
        </article>
        <article className="admin-stat-card admin-stat-card--sage">
          <span>Active orders</span>
          <strong>{loading ? "—" : activeOrders}</strong>
          <small>Not yet delivered or cancelled</small>
        </article>
        <article className="admin-stat-card">
          <span>Recent orders</span>
          <strong>{loading ? "—" : orders.length}</strong>
          <small>Latest 100 requests</small>
        </article>
      </section>

      <section className="admin-panel admin-orders-panel">
        <div className="admin-panel__heading">
          <div>
            <span className="admin-eyebrow">Live order feed</span>
            <h2>Customer orders</h2>
          </div>
          <span
            className={`admin-orders__live admin-orders__live--${realtimeStatus}`}
          >
            <span aria-hidden="true" />
              {realtimeStatus === "subscribed"
                ? "Live"
                : ["channel_error", "timed_out", "error"].includes(realtimeStatus)
                  ? "Unavailable"
                  : "Connecting"}
          </span>
        </div>

        {loading ? (
          <AdminLoader label="Loading customer orders…" />
        ) : orders.length ? (
          <>
            <p className="admin-orders__caption">
              Showing the latest {orders.length} orders. New orders appear
              automatically while this page is open.
            </p>
            <div className="admin-orders__table-wrap">
              <table className="admin-orders__table">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Items</th>
                    <th scope="col">Total</th>
                    <th scope="col">Status</th>
                    <th scope="col">WhatsApp update</th>
                    <th scope="col">Placed</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong className="admin-orders__number">
                          {order.orderNumber}
                        </strong>
                        <small>{order.paymentMethod}</small>
                      </td>
                      <td>
                        <strong>{order.customerName}</strong>
                        <a
                          className="admin-orders__phone"
                          href={`https://wa.me/${order.customerPhone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {order.customerPhone}
                        </a>
                        <details className="admin-orders__address">
                          <summary>{order.city} · Delivery details</summary>
                          <p>{order.address}</p>
                          {order.instructions && <p>{order.instructions}</p>}
                        </details>
                      </td>
                      <td>
                        <ul className="admin-orders__items">
                          {order.items.map((item) => (
                            <li key={item.id}>
                              {item.quantity} × {item.name}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td>
                        <strong>{formatPrice(order.total)}</strong>
                        <small>
                          {order.shipping === 0
                            ? "Free delivery"
                            : `${formatPrice(order.shipping)} delivery`}
                        </small>
                      </td>
                      <td>
                        <select
                          aria-label={`Update status for order ${order.orderNumber}`}
                          className={`admin-orders__status admin-orders__status--${order.status}`}
                          value={order.status}
                          disabled={savingOrderId === order.id}
                          onChange={(event) =>
                            handleStatusChange(order, event.target.value)
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status.value} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </select>
                        {savingOrderId === order.id && (
                          <small className="admin-orders__saving">Saving…</small>
                        )}
                      </td>
                      <td className="admin-orders__whatsapp">
                        {order.status !== "confirmed" ? (
                          <small>Available after confirmation</small>
                        ) : !order.whatsappOptIn ? (
                          <small>Customer did not consent</small>
                        ) : order.whatsappConfirmationSentAt ? (
                          <small className="admin-orders__whatsapp-sent">
                            Sent {formatDate(order.whatsappConfirmationSentAt)}
                          </small>
                        ) : order.whatsappConfirmationStartedAt &&
                          Date.now() -
                            new Date(
                              order.whatsappConfirmationStartedAt
                            ).getTime() <
                            10 * 60 * 1000 ? (
                          <small>Sending…</small>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={
                              savingOrderId === order.id ||
                              sendingConfirmationId === order.id
                            }
                            onClick={() => handleSendConfirmation(order.id)}
                          >
                            {sendingConfirmationId === order.id
                              ? "Sending…"
                              : order.whatsappConfirmationError
                                ? "Retry message"
                                : "Send message"}
                          </Button>
                        )}
                        {order.status === "confirmed" &&
                          order.whatsappConfirmationError && (
                            <small
                              className="admin-orders__whatsapp-error"
                              title={order.whatsappConfirmationError}
                            >
                              {order.whatsappConfirmationError}
                            </small>
                        )}
                      </td>
                      <td className="admin-orders__date">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : error ? (
          <div className="admin-empty">
            <h2>Orders could not be loaded.</h2>
            <p>Check the database setup and connection, then try again.</p>
          </div>
        ) : (
          <div className="admin-empty">
            <h2>No orders yet.</h2>
            <p>
              Orders submitted from the storefront will appear here as soon as
              the customer places them.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
