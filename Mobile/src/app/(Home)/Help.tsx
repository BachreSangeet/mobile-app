import React from "react";
import { ScrollView, View, Text } from "react-native";
import Header from "@/src/components/Header";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Help() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header title="Help & Support" GoBack />
      
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} className="px-5">
        <Text className="text-xl font-semibold text-gray-800 my-6">
          How can we help you?
        </Text>

        {/* Section: Appointments */}
        <View className="mb-6 p-4 bg-blue-50 rounded-2xl border border-blue-100">
          <Text className="text-blue-700 text-lg font-bold mb-2">
            📅 Book an Appointment
          </Text>
          <Text className="text-gray-600 leading-6 mb-1">1. Click to the <Text className="font-bold">Appointment</Text> Button.</Text>
          <Text className="text-gray-600 leading-6 mb-1">2. Fill the Form & Submit.</Text>
          <Text className="text-gray-600 leading-6">3. Tap <Text className="font-bold text-blue-600">Confirm Booking</Text>.</Text>
        </View>

        {/* Section: Medicine */}
        <View className="mb-6 p-4 bg-green-50 rounded-2xl border border-green-100">
          <Text className="text-green-700 text-lg font-bold mb-2">
            💊 Order Medicine
          </Text>
          <Text className="text-gray-600 leading-6 mb-1">1. Go to the <Text className="font-bold">Shop</Text> section.</Text>
          <Text className="text-gray-600 leading-6 mb-1">2. Search or upload your prescription.</Text>
          <Text className="text-gray-600 leading-6">3. Add to cart and proceed to checkout.</Text>
          <Text className="text-gray-600 leading-6 mt-2">4. Choose your preferred payment method.</Text>
          <Text className="text-gray-600 leading-6 mt-2">5. Track your order in the <Text className="font-bold">Orders</Text> tab.</Text>
        </View>

        {/* Section: General App Use */}
        <View className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-200">
          <Text className="text-gray-800 text-lg font-bold mb-2">
            📱 Using the App
          </Text>
          <View className="flex-row mb-1">
            <Text className="text-gray-400 mr-2">•</Text>
            <Text className="text-gray-600 flex-1">Use the bottom bar to explore services.</Text>
          </View>
          <View className="flex-row mb-1">
            <Text className="text-gray-400 mr-2">•</Text>
            <Text className="text-gray-600 flex-1">Check your <Text className="font-bold">Orders</Text> for delivery status.</Text>
          </View>
          <View className="flex-row">
            <Text className="text-gray-400 mr-2">•</Text>
            <Text className="text-gray-600 flex-1">Manage your health records in Profile.</Text>
          </View>
        </View>

        {/* Support Button */}
        <View className="mt-4 items-center">
          <Text className="text-gray-400 text-sm mb-4">Still need help?</Text>
          <View className="bg-black py-4 px-8 rounded-full shadow-lg">
            <Text className="text-white font-bold">Contact Support</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
