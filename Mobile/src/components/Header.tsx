import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface HeaderProps {
  title?: string;
  title2?: string;
  Show?: boolean;
  Search?: boolean;
  GoBack?: boolean;
}

export default function Header({
  title,
  Show,
  GoBack,
  Search,
  title2,
}: HeaderProps) {
  const router = useRouter();

  return (
    <>
      <View className="flex-row justify-between items-center border-black bg-teal-100 m-2 mt-2 p-4 border-2 rounded-lg ">
        <View>
          {title && (
            <Text className="text-3xl font-bold text-green-500 ">
              {title}
            </Text>
          )}
          {title2 && <Text className="text-green-300">{title2}</Text>}
        </View>
        <View className="flex-row   ">
          <View>
            {GoBack && (
              <TouchableOpacity onPress={() => router.back()} className="m-2">
                <Ionicons name="arrow-back" size={28} color="#111" />
              </TouchableOpacity>
            )}
          </View>
          <View>
            {Search && (
              <TouchableOpacity
                onPress={() => router.push("./Help")}
                className="m-2"
              >
                <FontAwesome name="info-circle" size={28} color="#14e977" />
              </TouchableOpacity>
            )}
          </View>
          <View>
            {Show && (
              <TouchableOpacity
                onPress={() => router.push("/Medicine")}
                className="m-2"
              >
                <Ionicons name="cart" size={28} color="#14e977" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </>
  );
}
