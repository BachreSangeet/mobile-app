import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function Card2() {
  const router = useRouter();
  return (
    <View className="flex-row justify-center items-center  ">
      <TouchableOpacity
        className="bg-teal-100 h-20 border-2 border-black  m-5 justify-center rounded-lg p-4"
        onPress={() => router.push("/Appointment")}
      >
        <Text className="text-2xl font-semibold">Appointment</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-row items-center border-2 bg-teal-100 h-20 m-4 justify-center rounded-xl p-4"
        onPress={() => router.push("/Record")}
      >
        <Text className="text-2xl font-semibold">Health Guides</Text>
       
      </TouchableOpacity>
    </View>
  );
}
