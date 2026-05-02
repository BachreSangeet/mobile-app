import Header from "@/src/components/Header";
import { useAppointmentHistory } from "@/src/lib/appointmentHistoryStore";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatStatus(status: "pending" | "confirmed" | "cancelled") {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getStatusClasses(status: "pending" | "confirmed" | "cancelled") {
  if (status === "confirmed") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "cancelled") {
    return "bg-rose-100 text-rose-700";
  }

  return "bg-amber-100 text-amber-700";
}

export default function Records() {
  const [searchQuery, setSearchQuery] = useState("");
  const appointments = useAppointmentHistory();
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAppointments = appointments.filter((appointment) => {
    if (!normalizedQuery) {
      return true;
    }

    return [
      appointment.fullName,
      appointment.phone,
      appointment.date,
      appointment.reason,
      appointment.status,
    ].some((value) => value.toLowerCase().includes(normalizedQuery));
  });

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Header title="Medical Records" GoBack />

      <View className="px-5 py-4">
        <View className="mb-4 rounded-3xl bg-blue-600 p-5 shadow-lg shadow-blue-900/10">
          <Text className="text-xl font-bold text-white">Appointment History</Text>
          <Text className="mt-2 text-sm leading-6 text-blue-100">
            Review your recent bookings and track their latest status in one place.
          </Text>
        </View>

        <View className="flex-row items-center rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm shadow-black/5">
          <Ionicons name="search-outline" size={20} color="#9ca3af" />
          <TextInput
            placeholder="Search appointments..."
            className="ml-3 flex-1 text-base text-gray-800"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList
        data={filteredAppointments}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 110,
          flexGrow: filteredAppointments.length ? 0 : 1,
        }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-12">
            <View className="mb-4 h-14 w-14 items-center justify-center rounded-full bg-blue-50">
              <Ionicons name="calendar-outline" size={28} color="#2563eb" />
            </View>
            <Text className="text-lg font-bold text-gray-800">
              No appointment history yet
            </Text>
            <Text className="mt-2 text-center text-sm leading-6 text-gray-500">
              Book an appointment and it will appear here on the record screen.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="mb-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm shadow-black/5">
            <View className="flex-row items-start justify-between">
              <View className="flex-1 pr-4">
                <View className="mb-3 flex-row items-center">
                  <View className="mr-3 h-12 w-12 items-center justify-center rounded-2xl bg-blue-100">
                    <Ionicons name="calendar" size={22} color="#2563eb" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-lg font-bold text-gray-800">
                      {item.reason}
                    </Text>
                    <Text className="text-sm text-gray-500">{item.fullName}</Text>
                  </View>
                </View>

                <Text className="text-sm text-gray-600">Date: {item.date}</Text>
                <Text className="mt-1 text-sm text-gray-600">Phone: {item.phone}</Text>
                {item.notes ? (
                  <Text className="mt-2 text-sm leading-6 text-gray-500">
                    Notes: {item.notes}
                  </Text>
                ) : null}
              </View>

              <Text
                className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusClasses(item.status)}`}
              >
                {formatStatus(item.status)}
              </Text>
            </View>
          </View>
        )}
      />

      <TouchableOpacity
        className="absolute bottom-10 right-6 h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-lg shadow-blue-500/50"
        onPress={() => router.push("/Appointment")}
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
