import { Stack } from "expo-router";
import React from "react";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" />
      <Stack.Screen name="Appointment" />
      <Stack.Screen name="Record" />
      <Stack.Screen name="Help" />
      <Stack.Screen name="Medicine" />
    </Stack>
  );
}
