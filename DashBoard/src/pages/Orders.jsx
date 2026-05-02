import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import { apiRequest } from '../lib/api';

const statusOptions = ['pending', 'confirmed', 'processing', 'delivered', 'cancelled'];

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [activeOrderId, setActiveOrderId] = useState('');

  const loadOrders = async () => {
    try {
      const response = await apiRequest('/orders');
      setOrders(response.data || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    const bootstrapOrders = async () => {
      await loadOrders();
    };

    void bootstrapOrders();
  }, []);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      setActiveOrderId(orderId);
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderStatus }),
      });
      await loadOrders();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setActiveOrderId('');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Orders"
        title="Medicine order page"
        description="Review customer medicine orders, inspect payment and address details, and update each delivery status from the admin dashboard."
      />

      {error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      <Panel className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr className="text-left text-xs uppercase tracking-[0.25em] text-slate-500">
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Items</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Address</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {orders.length ? (
                orders.map((order) => (
                  <tr key={order._id} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">{order.customerName}</p>
                      <p className="text-sm text-slate-500">{order.customerPhone}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">
                        {order.orderNumber}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      <p className="font-medium text-slate-800">
                        {order.items?.length || 0} item(s)
                      </p>
                      <p className="mt-1">
                        {order.items?.map((item) => `${item.name} x${item.quantity}`).join(', ') ||
                          'No items'}
                      </p>
                      <p className="mt-2 font-semibold text-emerald-700">
                        Rs. {order.totalAmount}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      <p className="font-medium capitalize text-slate-800">
                        {order.paymentMethod}
                      </p>
                      <p className="mt-1 capitalize text-slate-500">
                        Payment: {order.paymentStatus}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      <p>{order.shippingAddress?.addressLine1}</p>
                      {order.shippingAddress?.addressLine2 ? (
                        <p>{order.shippingAddress.addressLine2}</p>
                      ) : null}
                      <p>
                        {order.shippingAddress?.city}, {order.shippingAddress?.state}
                      </p>
                      <p>{order.shippingAddress?.postalCode}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={order.orderStatus}
                        onChange={(event) =>
                          handleStatusChange(order._id, event.target.value)
                        }
                        disabled={activeOrderId === order._id}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none ring-0 transition focus:border-cyan-500"
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-5 py-10 text-center text-sm text-slate-500">
                    No orders found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
