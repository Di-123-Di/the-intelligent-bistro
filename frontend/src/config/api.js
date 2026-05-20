import { Platform } from "react-native";

const getBaseUrl = () => {
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3001";
  }
  // Use Mac's local IP so physical iOS devices can reach the backend
  return "http://192.168.4.26:3001";
};

export const API_BASE_URL = getBaseUrl();
