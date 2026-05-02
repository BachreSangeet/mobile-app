import Card1 from "@/src/components/Card1";
import Card2 from "@/src/components/Card2";
import DocCard from "@/src/components/DocCard";
import Header from "@/src/components/Header";
import { Text, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

export default function Home() {
  return (
    <SafeAreaView className="bg-white linear-gradient(to-b, #f0f0f0, #ffffff) flex-1">
      <ScrollView showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#2ecc71', '#1abc9c']}
        style={{ flex: 1, padding: 16 }}
        >
      <Header
        title="Medilink"
        Search
        Show
      />
      
      
        <Card1 />
        <Card2 />
        
        {/* Your original text styling preserved */}
        <View className=" flex-col justify-center items-center">
          <Text className="font-medium">
            Get expert medical guidance, find the right doctor,
          </Text>
          <Text className="font-medium">
            and get answers to your health questions
          </Text>
          <Text className="font-medium">all in one trusted platform.</Text>
        </View>

        {/* Added DocCard below the text */}
        <View className="mt-4 px-2">
          <DocCard />
        </View>
          </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}