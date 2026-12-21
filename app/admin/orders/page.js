import { requireAdminPage } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import Order from "@/models/Order";
import "@/models/User"; // registers the model for populate
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";

export default async function AdminOrdersPage() {
  await requireAdminPage("/admin/orders");

  let orders = [];
  let loadError = "";
  try {
    await connectDB();
    orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .lean();
  } catch (err) {
    console.error("Admin orders", err);
    loadError = "Failed to load orders";
  }

  if (loadError) return <p className="py-6 text-center text-red-600">{loadError}</p>;
  if (orders.length === 0) {
    return <p className="py-6 text-center text-gray-500">No orders yet.</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Orders ({orders.length})</h2>
      {orders.map((order) => {
        const id = String(order._id);
        const addr = order.shippingAddress;
        return (
          <div key={id} className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 pb-2">
              <div className="text-sm">
                <p className="font-medium">Order #{id.slice(-8)}</p>
                <p className="text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                <p className="text-gray-500">
                  {order.user ? `${order.user.name} (${order.user.email})` : "Deleted user"}
                </p>
              </div>
              <OrderStatusSelect id={id} status={order.status} />
            </div>

            <ul className="divide-y divide-gray-100 text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex justify-between py-2">
                  <span>
                    {item.name} &times; {item.quantity}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap justify-between gap-2 border-t border-gray-100 pt-2 text-sm">
              <p className="text-gray-600">
                {addr.name}, {addr.phone} — {addr.address}, {addr.city}
              </p>
              <p className="font-semibold">
                Total ({order.paymentMethod}): {formatPrice(order.total)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
