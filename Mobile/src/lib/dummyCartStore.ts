import { useSyncExternalStore } from "react";

interface DummyMedicineInput {
  _id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
}

export interface DummyCartItem extends DummyMedicineInput {
  medicineId: string;
  quantity: number;
  isDummy?: boolean;
 
}

let dummyCartItems: DummyCartItem[] = [];

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return dummyCartItems;
}

export function useDummyCartItems() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function addDummyMedicineToCart(medicine: DummyMedicineInput) {
  const existingItem = dummyCartItems.find(
    (item) => item.medicineId === medicine._id,
  );

  if (existingItem) {
    dummyCartItems = dummyCartItems.map((item) =>
      item.medicineId === medicine._id
        ? { ...item, quantity: item.quantity + 1 }
        : item,
    );
  } else {
    dummyCartItems = [
      ...dummyCartItems,
      {
        _id: `dummy-cart-${medicine._id}`,
        medicineId: medicine._id,
        name: medicine.name,
        price: medicine.price,
        category: medicine.category,
        imageUrl: medicine.imageUrl,
        quantity: 1,
       
      },
    ];
  }

  emitChange();
}

export function removeDummyCartItem(cartItemId: string ) {
  dummyCartItems = dummyCartItems.filter((item) => item._id !== cartItemId);
  emitChange();
}

export function clearDummyCartItems() {
  dummyCartItems = [];
  emitChange();
}
