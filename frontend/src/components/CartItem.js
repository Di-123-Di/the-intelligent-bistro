import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";

const COLORS = {
  card: "#1a1a1a",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  red: "#E85D5D",
};

export default function CartItem({ item }) {
  const { removeItem, updateQuantity } = useCart();

  return (
    <View style={styles.container}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.thumbImage} />
      ) : (
        <Text style={styles.emoji}>{item.image}</Text>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.unitPrice}>${(item.price ?? 0).toFixed(2)} each</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.subtotal}>${((item.price ?? 0) * item.quantity).toFixed(2)}</Text>
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
            activeOpacity={0.7}
          >
            {item.quantity === 1 ? (
              <Ionicons name="trash-outline" size={14} color={COLORS.red} />
            ) : (
              <Ionicons name="remove" size={14} color={COLORS.gold} />
            )}
          </TouchableOpacity>
          <Text style={styles.qty}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={14} color={COLORS.gold} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e1e1e",
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  emoji: {
    fontSize: 32,
    width: 44,
    textAlign: "center",
  },
  thumbImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    resizeMode: "cover",
  },
  info: {
    flex: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  unitPrice: {
    color: COLORS.muted,
    fontSize: 12,
  },
  right: {
    alignItems: "flex-end",
    gap: 6,
  },
  subtotal: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: "700",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btn: {
    padding: 6,
    paddingHorizontal: 8,
  },
  qty: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 13,
    minWidth: 18,
    textAlign: "center",
  },
});
