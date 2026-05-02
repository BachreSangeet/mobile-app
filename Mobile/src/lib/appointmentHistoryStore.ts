import { useSyncExternalStore } from "react";

export interface AppointmentHistoryItem {
  _id: string;
  fullName: string;
  phone: string;
  date: string;
  reason: string;
  notes?: string;
  status: "pending" | "confirmed" | "cancelled";
  createdAt?: string;
}

let appointmentHistoryItems: AppointmentHistoryItem[] = [];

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
  return appointmentHistoryItems;
}

export function useAppointmentHistory() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function addAppointmentToHistory(appointment: AppointmentHistoryItem) {
  appointmentHistoryItems = [appointment, ...appointmentHistoryItems];
  emitChange();
}
