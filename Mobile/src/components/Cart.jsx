import { apiRequest } from "@/src/lib/api";
import React, { useEffect, useState } from "react";

const DUMMY_CART_ITEMS = [
  {
    _id: "dummy-cart-1",
    name: "Paracetamol",
    price: 450,
    quantity: 1,
    category: "Tablets",
    isDummy: true,
  },
  {
    _id: "dummy-cart-2",
    name: "Vitamin C",
    price: 299,
    quantity: 1,
    category: "Vitamins",
    isDummy: true,
  },
  {
    _id: "dummy-cart-3",
    name: "Cough Syrup",
    price: 45,
    quantity: 2,
    category: "Syrups",
    isDummy: true,
  },
];

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const loadCartItems = async () => {
    try {
      setLoading(true);
      setError("");
      setInfoMessage("");
      const response = await apiRequest("/cart");
      const nextItems = response.data || [];

      if (nextItems.length) {
        setItems(nextItems);
      } else {
        setItems(DUMMY_CART_ITEMS);
        setInfoMessage("Showing dummy cart items until real cart data is available.");
      }
    } catch (loadError) {
      setItems(DUMMY_CART_ITEMS);
      setError("");
      setInfoMessage(
        loadError instanceof Error
          ? `${loadError.message}. Showing dummy cart items.`
          : "Backend unavailable. Showing dummy cart items.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCartItems();
  }, []);

  const subtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.08; // Assuming 8% tax
  const total = subtotal + tax;

  const removeItem = async (id) => {
    const selectedItem = items.find((item) => item._id === id);

    if (selectedItem?.isDummy) {
      setItems(items.filter((item) => item._id !== id));
      return;
    }

    try {
      setError("");
      await apiRequest(`/cart/${id}`, { method: "DELETE" });
      await loadCartItems();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Failed to remove item");
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '800px', margin: '40px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>Shopping Cart ({items.length} Items)</h2>

      {error ? (
        <div style={{ marginBottom: '16px', color: '#b91c1c' }}>{error}</div>
      ) : null}

      {infoMessage ? (
        <div style={{ marginBottom: '16px', color: '#a16207' }}>{infoMessage}</div>
      ) : null}

      {loading ? (
        <div style={{ padding: '20px 0' }}>Loading cart...</div>
      ) : items.length > 0 ? (
        <>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                <th style={{ padding: '10px' }}>Product</th>
                <th>Price</th>
                <th>Qty</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '15px 10px' }}>
                    <strong>{item.name}</strong><br />
                    <small style={{ color: '#666' }}>{item.category}</small>
                  </td>
                  <td>${item.price}</td>
                  <td>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>${item.price * item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button onClick={() => void removeItem(item._id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ float: 'right', width: '250px', textAlign: 'right' }}>
            <p>Subtotal: <strong>${subtotal.toFixed(2)}</strong></p>
            <p>Tax (8%): <strong>${tax.toFixed(2)}</strong></p>
            <hr />
            <h3 style={{ color: '#2c3e50' }}>Total: ${total.toFixed(2)}</h3>
            <button style={{ width: '100%', padding: '12px', backgroundColor: '#27ae60', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold', cursor: 'pointer' }}>
              Proceed to Checkout
            </button>
          </div>
          <div style={{ clear: 'both' }}></div>
        </>
      ) : (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <p>Your cart is empty.</p>
          <button onClick={() => void loadCartItems()} style={{ color: '#007bff', background: 'none', border: '1px solid #007bff', padding: '5px 10px', borderRadius: '4px' }}>
            Refresh Cart
          </button>
        </div>
      )}
    </div>
  );
}
