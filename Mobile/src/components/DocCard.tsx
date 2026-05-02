import { apiRequest } from "@/src/lib/api";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  experience: number;
  status: "available" | "unavailable";
}

interface DoctorsResponse {
  success: boolean;
  data: Doctor[];
}

const specialtyDescriptions: Record<string, string> = {
  cardiologist: "Focused support for heart health, blood pressure, and recovery.",
  dermatologist: "Specialized care for skin concerns, allergies, and long-term treatment.",
  dentist: "Complete oral care guidance for pain relief and preventive treatment.",
  pediatrician: "Gentle care for children, growth checkups, and everyday health concerns.",
  neurologist: "Expert evaluation for nerve, brain, and migraine-related conditions.",
  orthopedist: "Treatment support for bones, joints, posture, and mobility concerns.",
  gynecologist: "Personalized care for women's health and routine wellness needs.",
  homoeopathic: "Holistic consultation focused on long-term wellness and symptom balance.",
};

function getDoctorInitials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "DR";
}

function getDoctorDescription(specialization: string) {
  return (
    specialtyDescriptions[specialization.trim().toLowerCase()] ||
    `Consult with an experienced ${specialization.toLowerCase()} specialist for trusted medical guidance.`
  );
}

function StatusBadge({ status }: { status: Doctor["status"] }) {
  const isAvailable = status === "available";

  return (
    <View
      className={`rounded-full border-2 px-3 py-1 ${
        isAvailable ? "border-black bg-green-300" : "border-black bg-orange-200"
      }`}
    >
      <Text className="text-xs font-bold capitalize">
        {isAvailable ? "Available" : "Unavailable"}
      </Text>
    </View>
  );
}

function EmptyState({
  message,
  actionLabel,
  onPress,
}: {
  message: string;
  actionLabel: string;
  onPress: () => void;
}) {
  return (
    <View className="rounded-3xl border-2 border-black bg-white p-5">
      <Text className="text-base font-semibold text-black">{message}</Text>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        className="mt-4 self-start rounded-full border-2 border-black bg-teal-100 px-4 py-2"
      >
        <Text className="font-semibold text-black">{actionLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

function DocCard() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest<DoctorsResponse>("/doctors");
      setDoctors(response.data || []);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Failed to load doctors",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDoctors();
  }, []);

  return (
    <View>
      <View className="mb-4 flex-row items-center justify-between">
        <View>
          <Text className="text-xl font-bold text-black">Doctors</Text>
          
        </View>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => void loadDoctors()}
          className="rounded-full border-2 border-black bg-teal-100 px-4 py-2"
        >
          <Text className="font-semibold text-black">Refresh</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View className="rounded-3xl border-2 border-black bg-white px-5 py-8">
          <ActivityIndicator size="small" color="#111" />
          <Text className="mt-3 text-center text-base font-medium text-gray-700">
            Loading doctors...
          </Text>
        </View>
      ) : null}

      {!loading && error ? (
        <EmptyState
          message={error}
          actionLabel="Retry"
          onPress={() => void loadDoctors()}
        />
      ) : null}

      {!loading && !error && doctors.length === 0 ? (
        <EmptyState
          message="No doctors have been added yet."
          actionLabel="Refresh"
          onPress={() => void loadDoctors()}
        />
      ) : null}

      {!loading && !error
        ? doctors.map((doctor) => (
            <View
              key={doctor._id}
              className="mb-4 overflow-hidden rounded-3xl border-2 border-black bg-white"
            >
              <View className="flex-row items-center border-b-2 border-black p-4">
                <View className="h-12 w-12 items-center justify-center rounded-full border-2 border-black bg-green-300">
                  <Text className="text-sm font-bold">
                    {getDoctorInitials(doctor.name)}
                  </Text>
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-lg font-bold text-black">
                    {doctor.name}
                  </Text>
                  <Text className="text-xs italic text-gray-600">
                    {doctor.specialization}
                  </Text>
                </View>
              </View>

              <View className="px-4 py-3">
                <Text className="font-medium text-gray-800">
                  {getDoctorDescription(doctor.specialization)}
                </Text>
              </View>

              <View className="mb-4 flex-row items-center justify-between px-4">
                <View>
                  <Text className="font-bold text-black">
                    Exp: <Text className="font-normal">{doctor.experience}+ Years</Text>
                  </Text>
                </View>
                <StatusBadge status={doctor.status} />
              </View>

              <View className="px-4 pb-4">
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push("/Appointment")}
                  className={`rounded-2xl border-2 border-black px-4 py-3 ${
                    doctor.status === "available" ? "bg-teal-100" : "bg-gray-200"
                  }`}
                  disabled={doctor.status !== "available"}
                >
                  <Text className="text-center font-bold text-black">
                    {doctor.status === "available"
                      ? "Book Appointment"
                      : "Currently Unavailable"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        : null}
    </View>
  );
}

export default DocCard;
