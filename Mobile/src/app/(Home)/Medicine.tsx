import { apiRequest } from "@/src/lib/api";
import { addDummyMedicineToCart } from "@/src/lib/dummyCartStore";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Header from "@/src/components/Header";

interface MedicineItem {
  _id: string;
  name: string;
  price: number;
  category: string;
  imageUrl: string;
  isDummy?: boolean;
}

interface MedicinesResponse {
  success: boolean;
  data: MedicineItem[];
}

const ALL_CATEGORY = "All";
const DUMMY_MEDICINES: MedicineItem[] = [
  {
    _id: "dummy-med-1",
    name: "Paracetamol 500mg",
    price: 45,
    category: "Fever",
    imageUrl: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
  {
    _id: "dummy-med-2",
    name: "Vitamin C Tablets",
    price: 120,
    category: "Supplements",
    imageUrl: "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
  {
    _id: "dummy-med-3",
    name: "Cough Syrup",
    price: 95,
    category: "Cold & Cough",
    imageUrl: "https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
  {
    _id: "dummy-med-4",
    name: "Pain Relief Spray",
    price: 180,
    category: "Pain Relief",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
  {
    _id: "dummy-med-5",
    name: "Antacid Gel",
    price: 88,
    category: "Digestion",
    imageUrl: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
  {
    _id: "dummy-med-6",
    name: "Calcium Capsules",
    price: 160,
    category: "Supplements",
    imageUrl: "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=600&q=80",
    isDummy: true,
  },
];

function Medicine() {
  const router = useRouter();
  const [medicines, setMedicines] = useState<MedicineItem[]>(DUMMY_MEDICINES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState(
    "Showing demo medicines first. Loading live medicines...",
  );
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [activeMedicineId, setActiveMedicineId] = useState("");

  const loadMedicines = async () => {
    try {
      setLoading(true);
      setError("");
      setInfoMessage("Showing demo medicines first. Loading live medicines...");
      const response = await apiRequest<MedicinesResponse>("/medicines");
      const nextMedicines = response.data || [];

      if (nextMedicines.length) {
        setMedicines([...DUMMY_MEDICINES, ...nextMedicines]);
        setInfoMessage("Showing demo medicines first, followed by live backend medicines.");
      } else {
        setMedicines(DUMMY_MEDICINES);
        setInfoMessage("Showing dummy medicines until real products are added.");
      }
    } catch (loadError) {
      setMedicines(DUMMY_MEDICINES);
      setError("");
      setInfoMessage(
        loadError instanceof Error
          ? `${loadError.message}. Showing dummy medicines.`
          : "Backend unavailable. Showing dummy medicines.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMedicines();
  }, []);

  const handleAddToCart = async (medicineId: string) => {
    const selectedMedicine = medicines.find((medicine) => medicine._id === medicineId);

    if (selectedMedicine?.isDummy) {
      addDummyMedicineToCart(selectedMedicine);
      setError("");
      setInfoMessage(
        "Dummy medicines are preview-only, but they will appear in the cart section.",
      );
      setSuccessMessage(`${selectedMedicine.name} added to cart.`);
      router.push("/Profile");
      return;
    }

    try {
      setActiveMedicineId(medicineId);
      setError("");
      setInfoMessage("");
      setSuccessMessage("");

      await apiRequest("/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ medicineId }),
      });

      setSuccessMessage(`${selectedMedicine?.name ?? "Medicine"} added to cart.`);
      router.push("/Profile");
    } catch (addError) {
      setError(
        addError instanceof Error ? addError.message : "Failed to add medicine",
      );
    } finally {
      setActiveMedicineId("");
    }
  };

  const categories = [
    ALL_CATEGORY,
    ...Array.from(new Set(medicines.map((medicine) => medicine.category))),
  ];

  const filteredMedicines =
    selectedCategory === ALL_CATEGORY
      ? medicines
      : medicines.filter((medicine) => medicine.category === selectedCategory);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Header title="Shop" GoBack Search />

      {error ? (
        <View className="mx-5 mt-2 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <Text className="font-medium text-rose-700">{error}</Text>
        </View>
      ) : null}

      {infoMessage ? (
        <View className="mx-5 mt-2 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <Text className="font-medium text-amber-700">{infoMessage}</Text>
        </View>
      ) : null}

      {successMessage ? (
        <View className="mx-5 mt-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <Text className="font-medium text-emerald-700">{successMessage}</Text>
        </View>
      ) : null}

      <View className="py-4">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={categories}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const isActive = item === selectedCategory;

            return (
              <TouchableOpacity
                className={`mr-3 rounded-full border px-5 py-2 ${
                  isActive ? "border-blue-600 bg-blue-600" : "border-gray-200 bg-gray-100"
                }`}
                onPress={() => setSelectedCategory(item)}
              >
                <Text className={`font-medium ${isActive ? "text-white" : "text-gray-700"}`}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <FlatList
        data={filteredMedicines}
        numColumns={2}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 20 }}
        ListEmptyComponent={
          <View className="mt-10 rounded-3xl border border-dashed border-gray-300 p-5">
            <Text className="text-center text-gray-500">
              No medicines available in this category right now.
            </Text>
          </View>
        }
        ListFooterComponent={
          loading ? (
            <View className="items-center justify-center py-6">
              <ActivityIndicator size="small" color="#111" />
              <Text className="mt-3 text-center text-gray-500">
                 medicines...
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View className="m-2 flex-1 rounded-3xl border border-gray-100 bg-white p-4 shadow-sm shadow-black/5">
            <View className="mb-3 h-32 items-center justify-center rounded-2xl bg-gray-50">
              {item.imageUrl ? (
                <Image
                  source={{ uri: item.imageUrl }}
                  className="h-full w-full rounded-2xl"
                  resizeMode="cover"
                />
              ) : (
                <Text className="text-gray-300">No Image</Text>
              )}
            </View>

            <Text className="text-xs font-bold uppercase text-blue-500">
              {item.category}
            </Text>
            <Text className="text-lg font-semibold text-gray-800" numberOfLines={1}>
              {item.name}
            </Text>

            <View className="mt-2 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-green-600">₹{item.price}</Text>
              <TouchableOpacity
                className="rounded-lg bg-blue-600 px-3 py-2"
                onPress={() => void handleAddToCart(item._id)}
                disabled={activeMedicineId === item._id}
              >
                <Text className="text-xs font-bold text-white">
                  {activeMedicineId === item._id ? "ADDING" : "ADD"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

export default Medicine;
