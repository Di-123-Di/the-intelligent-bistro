import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  card: "#1a1a1a",
  border: "#2a2a2a",
  gold: "#D4A853",
  goldLight: "#E8C470",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  red: "#E85D5D",
  green: "#5DC970",
};

export default function MenuCard({ item }) {
  const { cart, addItem, removeItem, updateQuantity } = useCart();
  const cartItem = cart.items.find((i) => i.id === item.id);
  const quantity = cartItem?.quantity || 0;
  const [expanded, setExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  const handleAdd = useCallback(() => {
    addItem(item, 1);
  }, [item, addItem]);

  const handleDecrement = useCallback(() => {
    if (quantity === 1) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, quantity - 1);
    }
  }, [item.id, quantity, removeItem, updateQuantity]);

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
            defaultSource={{ uri: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI6QAAAABJRU5ErkJggg==" }}
          />
        ) : (
          <Text style={styles.emoji}>{item.image}</Text>
        )}
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.badges}>
            {item.spicy && (
              <View style={[styles.badge, styles.spicyBadge]}>
                <Text style={styles.badgeText}>🌶 Spicy</Text>
              </View>
            )}
            {item.tags.includes("bestseller") && (
              <View style={[styles.badge, styles.goldBadge]}>
                <Text style={styles.badgeText}>★ Best</Text>
              </View>
            )}
          </View>
        </View>

        {/* Hidden full text to detect truncation */}
        <Text
          style={[styles.description, styles.hiddenText]}
          onTextLayout={(e) => {
            if (e.nativeEvent.lines.length > 2) setIsTruncated(true);
          }}
        >
          {item.description}
        </Text>

        <Text
          style={styles.description}
          numberOfLines={expanded ? undefined : 2}
        >
          {item.description}
        </Text>

        {isTruncated && (
          <TouchableOpacity onPress={() => setExpanded((v) => !v)} activeOpacity={0.7}>
            <Text style={styles.expandText}>{expanded ? "Less ▲" : "More ▼"}</Text>
          </TouchableOpacity>
        )}

        <View style={styles.footer}>
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
          {quantity === 0 ? (
            <TouchableOpacity style={styles.addButton} onPress={handleAdd} activeOpacity={0.8}>
              <Ionicons name="add" size={18} color={COLORS.bg} />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.quantityControl}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={handleDecrement}
                activeOpacity={0.7}
              >
                <Ionicons name="remove" size={16} color={COLORS.gold} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={handleAdd}
                activeOpacity={0.7}
              >
                <Ionicons name="add" size={16} color={COLORS.gold} />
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
    minHeight: 120,
  },
  imageContainer: {
    width: 100,
    height: 120,
    backgroundColor: "#222",
    overflow: "hidden",
  },
  image: {
    width: 100,
    height: 120,
    resizeMode: "cover",
  },
  emoji: {
    fontSize: 40,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 6,
  },
  name: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "700",
    flex: 1,
  },
  badges: {
    flexDirection: "row",
    gap: 4,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  spicyBadge: {
    backgroundColor: "rgba(232,93,93,0.2)",
  },
  goldBadge: {
    backgroundColor: "rgba(212,168,83,0.2)",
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
    marginBottom: 4,
  },
  hiddenText: {
    position: "absolute",
    opacity: 0,
    pointerEvents: "none",
  },
  expandText: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    color: COLORS.gold,
    fontSize: 16,
    fontWeight: "700",
  },
  addButton: {
    backgroundColor: COLORS.gold,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addButtonText: {
    color: COLORS.bg,
    fontWeight: "700",
    fontSize: 13,
  },
  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(212,168,83,0.1)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.3)",
    overflow: "hidden",
  },
  qtyButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  qtyText: {
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 14,
    minWidth: 20,
    textAlign: "center",
  },
});
