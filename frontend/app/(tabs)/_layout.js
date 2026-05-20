import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, StyleSheet } from "react-native";
import { useCart } from "../../src/context/CartContext";

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  border: "#1e1e1e",
  gold: "#D4A853",
  muted: "#555",
  text: "#F5F0E8",
};

function OrdersTabIcon({ color, focused }) {
  const { cart } = useCart();
  return (
    <View>
      <Ionicons
        name={focused ? "bag" : "bag-outline"}
        size={24}
        color={color}
      />
      {cart.itemCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {cart.itemCount > 99 ? "99+" : cart.itemCount}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.bg, borderBottomColor: COLORS.border },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: "700", color: COLORS.text },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 80,
          paddingBottom: 16,
        },
        tabBarActiveTintColor: COLORS.gold,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Menu",
          headerTitle: "The Intelligent Bistro",
          headerTitleStyle: { fontSize: 18, fontWeight: "800", color: COLORS.gold },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "restaurant" : "restaurant-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: "AI Order",
          headerTitle: "AI Assistant",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} size={24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Orders",
          headerTitle: "Orders",
          tabBarIcon: (props) => <OrdersTabIcon {...props} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    backgroundColor: "#D4A853",
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#0a0a0a",
    fontSize: 9,
    fontWeight: "800",
  },
});
