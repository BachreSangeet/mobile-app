import Constants from "expo-constants";
import { Platform } from "react-native";

type ExpoConfigLike = {
  extra?: {
    apiBaseUrl?: string;
  };
  hostUri?: string | null;
};

type Manifest2Like = {
  extra?: {
    expoClient?: {
      hostUri?: string;
    };
  };
};

function resolveApiBaseUrl() {
  const expoConfig = Constants.expoConfig as ExpoConfigLike | null;
  const manifest2 = (Constants as typeof Constants & { manifest2?: Manifest2Like })
    .manifest2;
  const configuredBaseUrl = expoConfig?.extra?.apiBaseUrl?.trim();

  if (configuredBaseUrl) {
    return configuredBaseUrl.replace(/\/$/, "");
  }

  const hostUri = expoConfig?.hostUri ?? manifest2?.extra?.expoClient?.hostUri;
  const host = hostUri?.split(":")[0];

  if (host) {
    return `http://${host}:5008/api`;
  }

  if (Platform.OS === "android") {
    return "http://10.0.2.2:5008/api";
  }

  return "http://localhost:5008/api";
}

export const API_BASE_URL = resolveApiBaseUrl();

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? ((await response.json()) as T)
    : ((await response.text()) as T);

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload !== null && "message" in payload
        ? String(payload.message)
        : "Request failed";

    throw new Error(message);
  }

  return payload;
}
