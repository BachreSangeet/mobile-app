import { FontAwesome } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
export default function Card1() {
  return (
    <View className=" flex-col rounded-2xl justify-center items-center p-4 m-1">
      <FontAwesome name="heartbeat" size={80} color="black" className=" animate-bounce"/>
    </View>
  );
}
