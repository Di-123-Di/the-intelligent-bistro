import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import { useMenu } from "../context/MenuContext";

const COLORS = {
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  border: "#2a2a2a",
  green: "#5DC970",
  bg: "#0a0a0a",
};

function SuggestCard({ action }) {
  const { addItem } = useCart();
  const { menuItems } = useMenu();
  const [added, setAdded] = useState(false);

  // Check top-level items first, then variant-level items
  const topItem = menuItems.find((i) => i.id === action.itemId);
  const variantItem = menuItems
    .flatMap((i) => (i.variants || []).map((v) => ({
      ...v,
      image: i.image,
      imageUrl: i.imageUrl,
      category: i.category,
    })))
    .find((v) => v.id === action.itemId);

  const menuItem = topItem || variantItem;
  // For parent drink items (have variants but no price), find the glass variant price
  const price = menuItem?.price
    ?? menuItem?.variants?.find((v) => v.label === "Glass")?.price;
  const displayName = action.itemName || menuItem?.name || "Unknown item";
  const emoji = menuItem?.image || "🍽";

  const handleAdd = () => {
    if (added) return;
    addItem({
      id: action.itemId,
      name: displayName,
      price: price ?? 0,
      image: menuItem?.image || emoji,
      imageUrl: menuItem?.imageUrl || null,
      category: menuItem?.category || "Unknown",
    }, action.quantity || 1);
    setAdded(true);
  };

  const imageUrl = menuItem?.imageUrl || variantItem?.imageUrl;

  return (
    <View style={styles.suggestCard}>
      <View style={styles.suggestThumb}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.suggestImage} />
        ) : (
          <Text style={styles.suggestEmoji}>{emoji}</Text>
        )}
      </View>
      <View style={styles.suggestInfo}>
        <Text style={styles.suggestName} numberOfLines={1}>{displayName}</Text>
        {price != null && <Text style={styles.suggestPrice}>${price.toFixed(2)}</Text>}
      </View>
      <TouchableOpacity
        style={[styles.suggestAddBtn, added && styles.suggestAddBtnDone]}
        onPress={handleAdd}
        activeOpacity={0.8}
        disabled={added}
      >
        {added ? (
          <Ionicons name="checkmark" size={14} color="#0a0a0a" />
        ) : (
          <Ionicons name="add" size={14} color="#0a0a0a" />
        )}
        <Text style={styles.suggestAddText}>{added ? "Added" : "Add"}</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function ChatBubble({ message }) {
  const isUser = message.role === "user";
  const addActions = (message.actions || []).filter((a) => a.type === "ADD_ITEM");
  const suggestActions = (message.actions || []).filter((a) => a.type === "SUGGEST_ITEM");
  const otherActions = (message.actions || []).filter(
    (a) => a.type !== "ADD_ITEM" && a.type !== "SUGGEST_ITEM"
  );

  return (
    <View style={[styles.wrapper, isUser ? styles.userWrapper : styles.aiWrapper]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🍽</Text>
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.text, isUser ? styles.userText : styles.aiText]}>
          {message.content}
        </Text>

        {/* Suggest cards — interactive buttons */}
        {suggestActions.length > 0 && (
          <View style={styles.suggestList}>
            {suggestActions.map((action, idx) => (
              <SuggestCard key={idx} action={action} />
            ))}
          </View>
        )}

        {/* ADD_ITEM confirmation tags */}
        {addActions.length > 0 && (
          <View style={styles.actionsContainer}>
            {addActions.map((action, idx) => (
              <View key={idx} style={styles.actionTag}>
                <Ionicons name="add-circle" size={12} color={COLORS.green} />
                <Text style={styles.actionText}>
                  Added {action.quantity}× {action.itemName}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Other actions (remove/clear) */}
        {otherActions.length > 0 && (
          <View style={styles.actionsContainer}>
            {otherActions.map((action, idx) => (
              <View key={idx} style={styles.actionTag}>
                <Ionicons
                  name={action.type === "REMOVE_ITEM" ? "remove-circle" : "refresh-circle"}
                  size={12}
                  color={COLORS.green}
                />
                <Text style={styles.actionText}>
                  {action.type === "REMOVE_ITEM" && `Removed ${action.itemName}`}
                  {action.type === "UPDATE_QUANTITY" && `Updated ${action.itemName} → ${action.quantity}`}
                  {action.type === "CLEAR_CART" && "Cleared cart"}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    marginVertical: 6,
    marginHorizontal: 16,
    alignItems: "flex-end",
    gap: 8,
  },
  userWrapper: { justifyContent: "flex-end" },
  aiWrapper: { justifyContent: "flex-start" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(212,168,83,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.3)",
  },
  avatarText: { fontSize: 16 },
  bubble: {
    maxWidth: "78%",
    borderRadius: 18,
    padding: 12,
    paddingHorizontal: 14,
  },
  userBubble: {
    backgroundColor: COLORS.gold,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    backgroundColor: "#1e1e1e",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: { fontSize: 14, lineHeight: 20 },
  userText: { color: "#0a0a0a", fontWeight: "500" },
  aiText: { color: COLORS.text },
  suggestList: {
    marginTop: 10,
    gap: 6,
  },
  suggestCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    gap: 0,
  },
  suggestThumb: {
    width: 52,
    height: 52,
    backgroundColor: "#222",
    justifyContent: "center",
    alignItems: "center",
  },
  suggestImage: {
    width: 52,
    height: 52,
    resizeMode: "cover",
  },
  suggestEmoji: { fontSize: 22 },
  suggestInfo: { flex: 1, paddingHorizontal: 10, paddingVertical: 8 },
  suggestName: { color: COLORS.text, fontSize: 13, fontWeight: "600" },
  suggestPrice: { color: COLORS.gold, fontSize: 12, marginTop: 1 },
  suggestAddBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginRight: 10,
  },
  suggestAddBtnDone: {
    backgroundColor: "#5DC970",
  },
  suggestAddText: {
    color: COLORS.bg,
    fontSize: 12,
    fontWeight: "700",
  },
  actionsContainer: { marginTop: 8, gap: 4 },
  actionTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(93,201,112,0.1)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  actionText: { color: COLORS.green, fontSize: 11, fontWeight: "600" },
});
