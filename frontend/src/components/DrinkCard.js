import React, { useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";

const COLORS = {
  card: "#1a1a1a",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  bg: "#0a0a0a",
  divider: "#242424",
};

function VariantRow({ item, variant }) {
  const { cart, addItem, removeItem, updateQuantity } = useCart();
  const cartItem = cart.items.find((i) => i.id === variant.id);
  const quantity = cartItem?.quantity || 0;

  const handleAdd = useCallback(() => {
    addItem(
      {
        id: variant.id,
        name: `${item.name} · ${variant.label}`,
        price: variant.price,
        image: item.image,
        imageUrl: item.imageUrl,
        category: item.category,
      },
      1
    );
  }, [item, variant, addItem]);

  const handleDecrement = useCallback(() => {
    if (quantity === 1) removeItem(variant.id);
    else updateQuantity(variant.id, quantity - 1);
  }, [variant.id, quantity, removeItem, updateQuantity]);

  return (
    <View style={styles.variantRow}>
      <Text style={styles.variantLabel}>{variant.label}</Text>
      <Text style={styles.variantPrice}>${variant.price.toFixed(2)}</Text>
      {quantity === 0 ? (
        <TouchableOpacity style={styles.addBtn} onPress={handleAdd} activeOpacity={0.8}>
          <Ionicons name="add" size={14} color={COLORS.bg} />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.qtyControl}>
          <TouchableOpacity style={styles.qtyBtn} onPress={handleDecrement} activeOpacity={0.7}>
            <Ionicons name="remove" size={13} color={COLORS.gold} />
          </TouchableOpacity>
          <Text style={styles.qtyText}>{quantity}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={handleAdd} activeOpacity={0.7}>
            <Ionicons name="add" size={13} color={COLORS.gold} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function DrinkCard({ item }) {
  const { cart, addItem, removeItem, updateQuantity } = useCart();

  if (item.variants) {
    return (
      <View style={styles.card}>
        <View style={styles.imageContainer}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
          ) : (
            <Text style={styles.emoji}>{item.image}</Text>
          )}
        </View>
        <View style={styles.content}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{item.name}</Text>
            {item.tags.includes("popular") && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Popular</Text>
              </View>
            )}
            {item.tags.includes("premium") && (
              <View style={[styles.badge, styles.premiumBadge]}>
                <Text style={styles.badgeText}>Premium</Text>
              </View>
            )}
          </View>
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
          <View style={styles.variants}>
            {item.variants.map((variant, i) => (
              <View key={variant.id}>
                {i > 0 && <View style={styles.variantDivider} />}
                <VariantRow item={item} variant={variant} />
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  // No-variant item (water etc.)
  const cartItem = cart.items.find((i) => i.id === item.id);
  const quantity = cartItem?.quantity || 0;

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.image} />
        ) : (
          <Text style={styles.emoji}>{item.image}</Text>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          {quantity === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => addItem(item, 1)} activeOpacity={0.8}>
              <Ionicons name="add" size={14} color={COLORS.bg} />
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyControl}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => quantity === 1 ? removeItem(item.id) : updateQuantity(item.id, quantity - 1)} activeOpacity={0.7}>
                <Ionicons name="remove" size={13} color={COLORS.gold} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => addItem(item, 1)} activeOpacity={0.7}>
                <Ionicons name="add" size={13} color={COLORS.gold} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 110,
  },
  imageContainer: {
    width: 100,
    height: 120,
    backgroundColor: "#222",
    overflow: "hidden",
    alignSelf: "flex-start",
  },
  image: {
    width: 100,
    height: 120,
    resizeMode: "cover",
  },
  emoji: {
    fontSize: 36,
  },
  content: {
    flex: 1,
    padding: 12,
    paddingBottom: 10,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 3,
  },
  name: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  badge: {
    backgroundColor: "rgba(212,168,83,0.2)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  premiumBadge: {
    backgroundColor: "rgba(212,168,83,0.3)",
  },
  badgeText: {
    fontSize: 10,
    color: COLORS.gold,
    fontWeight: "600",
  },
  description: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
  },
  variants: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 6,
    gap: 0,
  },
  variantDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  variantRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 3,
  },
  variantLabel: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "500",
    width: 44,
  },
  variantPrice: {
    color: COLORS.gold,
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  addBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  addBtnText: {
    color: COLORS.bg,
    fontWeight: "700",
    fontSize: 12,
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(212,168,83,0.1)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.3)",
  },
  qtyBtn: {
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  qtyText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 12,
    minWidth: 16,
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    color: COLORS.gold,
    fontSize: 15,
    fontWeight: "700",
  },
});
