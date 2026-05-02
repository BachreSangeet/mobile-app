import { apiRequest } from "@/src/lib/api";
import {
  clearDummyCartItems,
  removeDummyCartItem,
  useDummyCartItems,
} from "@/src/lib/dummyCartStore";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "../components/Header";

const initialAddressForm = {
  fullName: "Sangeet Bachre",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  landmark: "",
  addressType: "home",
};

interface Address {
  _id: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  landmark?: string;
  addressType: "home" | "work" | "other";
}

interface AddressesResponse {
  success: boolean;
  data: Address[];
}

interface CartItem {
  _id: string;
  medicineId: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  quantity: number;
  isDummy?: boolean;
}

interface CartResponse {
  success: boolean;
  data: CartItem[];
}

interface OrderItem {
  medicineId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
}

interface Order {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  paymentMethod: "online" | "offline";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus:
    | "pending"
    | "confirmed"
    | "processing"
    | "delivered"
    | "cancelled";
  totalAmount: number;
  createdAt: string;
}

interface OrdersResponse {
  success: boolean;
  data: Order[];
}

const statusColors: Record<
  Order["orderStatus"],
  { container: string; text: string }
> = {
  pending: { container: "bg-amber-100", text: "text-amber-800" },
  confirmed: { container: "bg-sky-100", text: "text-sky-800" },
  processing: { container: "bg-violet-100", text: "text-violet-800" },
  delivered: { container: "bg-emerald-100", text: "text-emerald-800" },
  cancelled: { container: "bg-rose-100", text: "text-rose-800" },
};

function formatOrderDate(value: string) {
  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return parsedDate.toLocaleString("en-IN");
}

export default function Profile() {
  const isFocused = useIsFocused();
  const dummyCartItems = useDummyCartItems();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [form, setForm] = useState(initialAddressForm);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [loadingCart, setLoadingCart] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [cartError, setCartError] = useState("");
  const [orderError, setOrderError] = useState("");
  const [activeCartItemId, setActiveCartItemId] = useState("");

  const selectedAddress =
    addresses.find((address) => address._id === selectedAddressId) ??
    addresses[0] ??
    null;
  const displayCartItems = [...dummyCartItems, ...cartItems];

  const loadAddresses = async () => {
    try {
      setLoadingAddresses(true);
      const response = await apiRequest<AddressesResponse>("/addresses");
      const nextAddresses = response.data || [];

      setAddresses(nextAddresses);
      setSelectedAddressId((current) =>
        nextAddresses.some((address) => address._id === current)
          ? current
          : (nextAddresses[0]?._id ?? ""),
      );
      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Failed to load addresses",
      );
    } finally {
      setLoadingAddresses(false);
    }
  };

  const loadCartItems = async () => {
    try {
      setLoadingCart(true);
      setCartError("");
      const response = await apiRequest<CartResponse>("/cart");
      setCartItems(response.data || []);
    } catch (loadError) {
      setCartError(
        loadError instanceof Error ? loadError.message : "Failed to load cart items",
      );
    } finally {
      setLoadingCart(false);
    }
  };

  const loadOrders = async (phone?: string) => {
    if (!phone) {
      setOrders([]);
      setOrderError("");
      return;
    }

    try {
      setLoadingOrders(true);
      setOrderError("");
      const response = await apiRequest<OrdersResponse>(
        `/orders?phone=${encodeURIComponent(phone)}`,
      );
      setOrders(response.data || []);
    } catch (loadError) {
      setOrderError(
        loadError instanceof Error ? loadError.message : "Failed to load orders",
      );
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    void loadAddresses();
    void loadCartItems();
  }, []);

  useEffect(() => {
    void loadOrders(selectedAddress?.phone);
  }, [selectedAddress?.phone]);

  useEffect(() => {
    if (!isFocused) {
      return;
    }

    void loadCartItems();
  }, [isFocused]);

  const updateField = (field: keyof typeof initialAddressForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSaveAddress = async () => {
    if (
      !form.fullName.trim() ||
      !form.phone.trim() ||
      !form.addressLine1.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.postalCode.trim()
    ) {
      setSuccessMessage("");
      setError("Please fill in all required address fields.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccessMessage("");

      await apiRequest("/addresses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode.trim(),
          landmark: form.landmark.trim(),
          addressType: form.addressType,
        }),
      });

      setForm(initialAddressForm);
      setShowAddressForm(false);
      setSuccessMessage("Address saved successfully.");
      await loadAddresses();
    } catch (saveError) {
      setSuccessMessage("");
      setError(
        saveError instanceof Error ? saveError.message : "Failed to save address",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveCartItem = async (cartItemId: string, isDummy = false) => {
    if (isDummy) {
      removeDummyCartItem(cartItemId);
      return;
    }

    try {
      setActiveCartItemId(cartItemId);
      setCartError("");
      await apiRequest(`/cart/${cartItemId}`, {
        method: "DELETE",
      });
      await loadCartItems();
    } catch (removeError) {
      setCartError(
        removeError instanceof Error ? removeError.message : "Failed to remove cart item",
      );
    } finally {
      setActiveCartItemId("");
    }
  };

  const handleOpenPaymentModal = () => {
    if (!selectedAddress) {
      setOrderError("Please select a delivery address before confirming the order.");
      return;
    }

   

    if (!displayCartItems.length) {
      setOrderError("Please add medicines to the cart before placing an order.");
      return;
    }

    setOrderError("");
    setShowPaymentModal(true);
  };

  const handlePlaceOrder = async (paymentMethod: "online" | "offline") => {
    if (!selectedAddress) {
      setOrderError("Please select a delivery address before placing the order.");
      return;
    }

    try {
      setIsPlacingOrder(true);
      setOrderError("");
      setSuccessMessage("");

      await apiRequest("/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId: selectedAddress._id,
          paymentMethod,
        }),
      });

      setShowPaymentModal(false);
      setSuccessMessage(
        `Order confirmed with ${paymentMethod} payment. You can now track it below.`,
      );
      clearDummyCartItems();
      await loadCartItems();
      await loadOrders(selectedAddress.phone);
    } catch (placeOrderError) {
      setOrderError(
        placeOrderError instanceof Error
          ? placeOrderError.message
          : "Failed to place order",
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const cartTotal = displayCartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header title="Profile" GoBack />

      <Modal
        transparent
        visible={showPaymentModal}
        animationType="fade"
        onRequestClose={() => setShowPaymentModal(false)}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <View className="w-full rounded-3xl bg-white p-6">
            <Text className="text-xl font-bold text-gray-900">Choose payment</Text>
            <Text className="mt-2 text-gray-500">
              Select how the customer will pay for this order.
            </Text>

            <TouchableOpacity
              className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-4"
              onPress={() => void handlePlaceOrder("online")}
              disabled={isPlacingOrder}
            >
              <Text className="text-base font-bold text-blue-800">
                Pay Online
              </Text>
              <Text className="mt-1 text-sm text-blue-700">
                Mark payment as paid and confirm the order.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"
              onPress={() => void handlePlaceOrder("offline")}
              disabled={isPlacingOrder}
            >
              <Text className="text-base font-bold text-amber-800">
                Pay Offline
              </Text>
              <Text className="mt-1 text-sm text-amber-700">
                Cash on delivery or pay at pickup.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-4 items-center rounded-2xl border border-gray-200 p-4"
              onPress={() => setShowPaymentModal(false)}
              disabled={isPlacingOrder}
            >
              {isPlacingOrder ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#111827" />
                  <Text className="ml-3 font-semibold text-gray-800">
                    Confirming order...
                  </Text>
                </View>
              ) : (
                <Text className="font-semibold text-gray-700">Cancel</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView className="px-6" contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="my-8 flex-row items-center">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-gray-200">
            <Ionicons name="person" size={40} color="#9ca3af" />
          </View>
          <View className="ml-5">
            <Text className="text-2xl font-bold text-gray-900">Sangeet Bachre</Text>
            <Text className="text-gray-500">sangeet@example.com</Text>
          </View>
        </View>

        {error ? (
          <View className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <Text className="font-medium text-rose-700">{error}</Text>
          </View>
        ) : null}

        {successMessage ? (
          <View className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <Text className="font-medium text-emerald-700">{successMessage}</Text>
          </View>
        ) : null}

        <View className="space-y-2">
          <TouchableOpacity
            className="flex-row items-center rounded-2xl border border-gray-200 p-4"
            onPress={() => setShowAddressForm((current) => !current)}
          >
            <Ionicons name="location-outline" size={22} color="#4b5563" />
            <Text className="ml-4 text-base font-semibold text-gray-700">
              {showAddressForm ? "Hide address form" : "Add address"}
            </Text>
          </TouchableOpacity>

          {showAddressForm ? (
            <View className="mt-4 rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
              <Text className="mb-4 text-lg font-bold text-emerald-900">
                Add New Address
              </Text>

              <TextInput
                placeholder="Full Name"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.fullName}
                onChangeText={(value) => updateField("fullName", value)}
              />
              <TextInput
                placeholder="Phone Number"
                keyboardType="phone-pad"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.phone}
                onChangeText={(value) => updateField("phone", value)}
              />
              <TextInput
                placeholder="Address Line 1"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.addressLine1}
                onChangeText={(value) => updateField("addressLine1", value)}
              />
              <TextInput
                placeholder="Address Line 2 (Optional)"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.addressLine2}
                onChangeText={(value) => updateField("addressLine2", value)}
              />
              <TextInput
                placeholder="City"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.city}
                onChangeText={(value) => updateField("city", value)}
              />
              <TextInput
                placeholder="State"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.state}
                onChangeText={(value) => updateField("state", value)}
              />
              <TextInput
                placeholder="Postal Code"
                className="mb-3 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.postalCode}
                onChangeText={(value) => updateField("postalCode", value)}
              />
              <TextInput
                placeholder="Landmark (Optional)"
                className="mb-4 rounded-2xl border border-emerald-100 bg-white p-4"
                value={form.landmark}
                onChangeText={(value) => updateField("landmark", value)}
              />

              <View className="mb-4 flex-row">
                {(["home", "work", "other"] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    className={`mr-3 rounded-full border px-4 py-2 ${
                      form.addressType === type
                        ? "border-emerald-700 bg-emerald-700"
                        : "border-emerald-200 bg-white"
                    }`}
                    onPress={() => updateField("addressType", type)}
                  >
                    <Text
                      className={`font-semibold capitalize ${
                        form.addressType === type ? "text-white" : "text-emerald-800"
                      }`}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                className="items-center rounded-2xl bg-emerald-600 p-4"
                onPress={() => void handleSaveAddress()}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color="#fff" />
                    <Text className="ml-3 text-base font-bold text-white">
                      Saving...
                    </Text>
                  </View>
                ) : (
                  <Text className="text-base font-bold text-white">
                    Save Address
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          ) : null}

          <View className="mt-6">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-gray-900">Saved Addresses</Text>
              <TouchableOpacity onPress={() => void loadAddresses()}>
                <Text className="font-semibold text-emerald-700">Refresh</Text>
              </TouchableOpacity>
            </View>

            {loadingAddresses ? (
              <View className="rounded-2xl border border-gray-200 p-4">
                <ActivityIndicator size="small" color="#111" />
                <Text className="mt-3 text-center text-gray-500">
                  Loading addresses...
                </Text>
              </View>
            ) : addresses.length ? (
              addresses.map((address) => {
                const isSelected = selectedAddress?._id === address._id;

                return (
                  <TouchableOpacity
                    key={address._id}
                    className={`mb-4 rounded-3xl border bg-white p-4 ${
                      isSelected
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-gray-200"
                    }`}
                    onPress={() => setSelectedAddressId(address._id)}
                    activeOpacity={0.85}
                  >
                    <View className="mb-2 flex-row items-center justify-between">
                      <Text className="text-base font-bold text-gray-900">
                        {address.fullName}
                      </Text>
                      <View
                        className={`rounded-full px-3 py-1 ${
                          isSelected ? "bg-emerald-600" : "bg-emerald-100"
                        }`}
                      >
                        <Text
                          className={`font-semibold capitalize ${
                            isSelected ? "text-white" : "text-emerald-800"
                          }`}
                        >
                          {isSelected ? "selected" : address.addressType}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-gray-700">{address.phone}</Text>
                    <Text className="mt-2 text-gray-700">{address.addressLine1}</Text>
                    {address.addressLine2 ? (
                      <Text className="text-gray-700">{address.addressLine2}</Text>
                    ) : null}
                    <Text className="text-gray-700">
                      {address.city}, {address.state} - {address.postalCode}
                    </Text>
                    {address.landmark ? (
                      <Text className="mt-1 text-gray-500">
                        Landmark: {address.landmark}
                      </Text>
                    ) : null}
                    {!isSelected ? (
                      <Text className="mt-3 font-semibold text-emerald-700">
                        Tap to deliver here
                      </Text>
                    ) : (
                      <Text className="mt-3 font-semibold text-emerald-700">
                        This address will be used for your next order
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })
            ) : (
              <View className="rounded-2xl border border-dashed border-gray-300 p-4">
                <Text className="text-gray-500">
                  No saved addresses yet. Use the Add address button to create one.
                </Text>
              </View>
            )}
          </View>

          <View className="mt-6">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="text-lg font-bold text-gray-900">Medicine Cart</Text>
                <Text className="text-sm text-gray-500">
                  {displayCartItems.length} items selected
                </Text>
              </View>
              <TouchableOpacity onPress={() => void loadCartItems()}>
                <Text className="font-semibold text-emerald-700">Refresh</Text>
              </TouchableOpacity>
            </View>

            {cartError ? (
              <View className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <Text className="font-medium text-rose-700">{cartError}</Text>
              </View>
            ) : null}

            {orderError ? (
              <View className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <Text className="font-medium text-rose-700">{orderError}</Text>
              </View>
            ) : null}

            {loadingCart && !displayCartItems.length ? (
              <View className="rounded-2xl border border-gray-200 p-4">
                <ActivityIndicator size="small" color="#111" />
                <Text className="mt-3 text-center text-gray-500">
                  Loading cart items...
                </Text>
              </View>
            ) : displayCartItems.length ? (
              <View>
                {displayCartItems.map((item) => (
                  <View
                    key={item._id}
                    className="mb-4 rounded-3xl border border-gray-200 bg-white p-4"
                  >
                    <View className="flex-row">
                      <View className="h-20 w-20 overflow-hidden rounded-2xl bg-gray-100">
                        {item.imageUrl ? (
                          <Image
                            source={{ uri: item.imageUrl }}
                            className="h-full w-full"
                            resizeMode="cover"
                          />
                        ) : (
                          <View className="h-full w-full items-center justify-center">
                            <Text className="text-gray-400">No image</Text>
                          </View>
                        )}
                      </View>
                      <View className="ml-4 flex-1">
                        <View className="flex-row items-start justify-between">
                          <View className="flex-1 pr-3">
                            <Text className="text-base font-bold text-gray-900">
                              {item.name}
                            </Text>
                            <Text className="mt-1 text-sm uppercase text-blue-500">
                              {item.category}
                            </Text>
                          
                          </View>
                          <Text className="font-bold text-emerald-700">
                            Rs. {item.price * item.quantity}
                          </Text>
                        </View>
                        <Text className="mt-2 text-gray-600">
                          Qty: {item.quantity} x Rs. {item.price}
                        </Text>
                        <TouchableOpacity
                          className="mt-3 self-start rounded-full border border-rose-300 px-4 py-2"
                          onPress={() => void handleRemoveCartItem(item._id, )}
                          disabled={activeCartItemId === item._id}
                        >
                          <Text className="font-semibold text-rose-600">
                            {activeCartItemId === item._id ? "Removing..." : "Remove"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                ))}

                <View className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
                  <Text className="text-sm text-emerald-800">Estimated total</Text>
                  <Text className="mt-1 text-2xl font-bold text-emerald-900">
                    Rs. {cartTotal}
                  </Text>
                  <Text className="mt-2 text-sm text-emerald-700">
                    Delivery address:{" "}
                    {selectedAddress
                      ? `${selectedAddress.addressLine1}, ${selectedAddress.city}`
                      : "Select an address first"}
                  </Text>
                  
                </View>

                <TouchableOpacity
                  className={`mt-4 items-center rounded-2xl p-4 ${
                    isPlacingOrder ? "bg-gray-400" : "bg-blue-600"
                  }`}
                  onPress={handleOpenPaymentModal}
                  disabled={isPlacingOrder}
                >
                  <Text className="text-base font-bold text-white">
                    {isPlacingOrder ? "Confirming..." : "Confirm Order"}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="rounded-2xl border border-dashed border-gray-300 p-4">
                <Text className="text-gray-500">
                  No medicines selected yet. Add medicines from the Shop screen.
                </Text>
              </View>
            )}
          </View>

          <View className="mt-6">
            <View className="mb-3 flex-row items-center justify-between">
              <View>
                <Text className="text-lg font-bold text-gray-900">Track Orders</Text>
                <Text className="text-sm text-gray-500">
                  Follow your latest medicine order status here
                </Text>
              </View>
              {selectedAddress?.phone ? (
                <TouchableOpacity onPress={() => void loadOrders(selectedAddress.phone)}>
                  <Text className="font-semibold text-emerald-700">Refresh</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {loadingOrders ? (
              <View className="rounded-2xl border border-gray-200 p-4">
                <ActivityIndicator size="small" color="#111" />
                <Text className="mt-3 text-center text-gray-500">
                  Loading orders...
                </Text>
              </View>
            ) : orderError ? (
              <View className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <Text className="font-medium text-rose-700">{orderError}</Text>
              </View>
            ) : orders.length ? (
              orders.map((order) => (
                <View
                  key={order._id}
                  className="mb-4 rounded-3xl border border-gray-200 bg-white p-4"
                >
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1 pr-3">
                      <Text className="text-base font-bold text-gray-900">
                        {order.orderNumber}
                      </Text>
                      <Text className="mt-1 text-sm text-gray-500">
                        {formatOrderDate(order.createdAt)}
                      </Text>
                    </View>
                    <View
                      className={`rounded-full px-3 py-1 ${
                        statusColors[order.orderStatus].container
                      }`}
                    >
                      <Text
                        className={`font-semibold capitalize ${
                          statusColors[order.orderStatus].text
                        }`}
                      >
                        {order.orderStatus}
                      </Text>
                    </View>
                  </View>

                  <Text className="mt-3 text-sm text-gray-600">
                    Payment: {order.paymentMethod} ({order.paymentStatus})
                  </Text>
                  <Text className="mt-1 text-sm text-gray-600">
                    Total: Rs. {order.totalAmount}
                  </Text>
                  <Text className="mt-3 font-semibold text-gray-800">Items</Text>
                  <Text className="mt-1 text-sm leading-6 text-gray-600">
                    {order.items.map((item) => `${item.name} x${item.quantity}`).join(", ")}
                  </Text>
                </View>
              ))
            ) : (
              <View className="rounded-2xl border border-dashed border-gray-300 p-4">
                <Text className="text-gray-500">
                  No tracked orders yet. Confirm an order from your cart to see it here.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
