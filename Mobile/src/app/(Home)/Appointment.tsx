import { apiRequest } from "@/src/lib/api";
import { addAppointmentToHistory } from "@/src/lib/appointmentHistoryStore";
import Header from "@/src/components/Header";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const initialForm = {
  fullName: "",
  phone: "",
  date: "",
  reason: "",
  notes: "",
};

interface AppointmentResponse {
  success: boolean;
  data: {
    _id: string;
    fullName: string;
    phone: string;
    date: string;
    reason: string;
    notes?: string;
    status: "pending" | "confirmed" | "cancelled";
    createdAt?: string;
  };
}

export default function Appointment() {
  const [form, setForm] = useState(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const updateField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!form.fullName.trim() || !form.phone.trim() || !form.date.trim() || !form.reason.trim()) {
      setSuccessMessage("");
      setError("Please fill in full name, phone, date, and reason for visit.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccessMessage("");

      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        date: form.date.trim(),
        reason: form.reason.trim(),
        notes: form.notes.trim(),
      };

      const response = await apiRequest<AppointmentResponse>("/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      addAppointmentToHistory(response.data);
      setForm(initialForm);
      setSuccessMessage(
        `Appointment booked successfully. Current status: ${response.data.status}.`,
      );
    } catch (submitError) {
      setSuccessMessage("");
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Failed to book appointment",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header title="Book Appointment" GoBack />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        className="px-6 pt-4"
      >
        <Text className="mb-1 text-2xl font-bold text-emerald-900">
          Patient Details
        </Text>
        <Text className="mb-6 text-gray-500">
          Please fill in the information below.
        </Text>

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

        <View className="mb-4">
          <Text className="mb-2 font-semibold text-emerald-800">Full Name</Text>
          <TextInput
            placeholder="John Doe"
            className="w-full rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-900"
            value={form.fullName}
            onChangeText={(value) => updateField("fullName", value)}
          />
        </View>

        <View className="mb-4">
          <Text className="mb-2 font-semibold text-emerald-800">
            Phone Number
          </Text>
          <TextInput
            placeholder="+1 234 567 890"
            keyboardType="phone-pad"
            className="w-full rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-900"
            value={form.phone}
            onChangeText={(value) => updateField("phone", value)}
          />
        </View>

        <View className="mb-4">
          <Text className="mb-2 font-semibold text-emerald-800">
            Preferred Date
          </Text>
          <TextInput
            placeholder="DD/MM/YYYY"
            className="w-full rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-900"
            value={form.date}
            onChangeText={(value) => updateField("date", value)}
          />
        </View>

        <View className="mb-4">
          <Text className="mb-2 font-semibold text-emerald-800">
            Reason for Visit
          </Text>
          <TextInput
            placeholder="e.g. Annual Checkup"
            className="w-full rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-900"
            value={form.reason}
            onChangeText={(value) => updateField("reason", value)}
          />
        </View>

        <View className="mb-8">
          <Text className="mb-2 font-semibold text-emerald-800">
            Additional Notes (Optional)
          </Text>
          <TextInput
            placeholder="Any specific concerns..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            className="h-32 w-full rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-900"
            value={form.notes}
            onChangeText={(value) => updateField("notes", value)}
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          className="items-center rounded-2xl bg-emerald-600 p-4 shadow-md shadow-emerald-900/20"
          onPress={() => void handleSubmit()}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View className="flex-row items-center">
              <ActivityIndicator size="small" color="#fff" />
              <Text className="ml-3 text-lg font-bold text-white">
                Booking...
              </Text>
            </View>
          ) : (
            <Text className="text-lg font-bold text-white">
              Confirm Appointment
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
