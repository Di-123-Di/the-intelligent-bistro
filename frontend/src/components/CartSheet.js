import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import CartItem from "./CartItem";
import { API_BASE_URL } from "../config/api";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.65;

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  red: "#E85D5D",
};

export default function CartSheet({ visible, onClose }) {
  const { cart, clearCart, placeOrder, addItem } = useCart();
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const [recommendation, setRecommendation] = useState(null);
  const [recoLoading, setRecoLoading] = useState(false);
  const recoTimerRef = useRef(null);
  const lastFoodKeyRef = useRef(null);

  useEffect(() => {
    const foodItems = cart.items.filter((i) => !i.id.startsWith("bev-"));
    if (foodItems.length === 0) {
      setRecommendation(null);
      lastFoodKeyRef.current = null;
      return;
    }
    const foodKey = foodItems.map((i) => `${i.id}:${i.quantity}`).join(",");
    if (foodKey === lastFoodKeyRef.current) return;
    lastFoodKeyRef.current = foodKey;

    clearTimeout(recoTimerRef.current);
    recoTimerRef.current = setTimeout(async () => {
      setRecoLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/recommend`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cartItems: foodItems }),
        });
        const data = await res.json();
        if (data.item) setRecommendation(data);
      } catch {
        // silently ignore recommendation errors
      } finally {
        setRecoLoading(false);
      }
    }, 600);
    return () => clearTimeout(recoTimerRef.current);
  }, [cart.items]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SHEET_HEIGHT,
          duration: 280,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleCheckout = () => {
    Alert.alert(
      "Confirm Order",
      `Place order for $${(cart.total * 1.10).toFixed(2)}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Place Order",
          onPress: async () => {
            await placeOrder(cart);
            onClose();
            Alert.alert("Order Placed!", "Thank you! Your order has been sent to the kitchen.");
          },
        },
      ]
    );
  };

  const handleClear = () => {
    Alert.alert("Clear Cart", "Remove all items?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => { clearCart(); onClose(); } },
    ]);
  };

  if (!visible && translateY._value === SHEET_HEIGHT) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop */}
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
      </TouchableWithoutFeedback>

      {/* Sheet */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
        {/* Handle */}
        <View style={styles.handleContainer}>
          <View style={styles.handle} />
        </View>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Your Order</Text>
          <View style={styles.headerRight}>
            {cart.itemCount > 0 && (
              <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                <Ionicons name="trash-outline" size={15} color={COLORS.red} />
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="chevron-down" size={22} color={COLORS.muted} />
            </TouchableOpacity>
          </View>
        </View>

        {cart.items.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyText}>Your cart is empty</Text>
          </View>
        ) : (
          <>
            <ScrollView
              style={styles.itemList}
              contentContainerStyle={styles.itemListContent}
              showsVerticalScrollIndicator={false}
            >
              {cart.items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </ScrollView>

            {(recoLoading || (recommendation && !cart.items.find((i) => i.id === recommendation.item.id))) && (
              <View style={styles.recoCard}>
                <View style={styles.recoHeader}>
                  <Ionicons name="sparkles" size={13} color={COLORS.gold} />
                  <Text style={styles.recoLabel}>AI Recommends</Text>
                </View>
                {recoLoading ? (
                  <ActivityIndicator size="small" color={COLORS.gold} style={{ marginVertical: 6 }} />
                ) : (
                  <View style={styles.recoBody}>
                    <View style={styles.recoInfo}>
                      <Text style={styles.recoName}>{recommendation.item.name}</Text>
                      <Text style={styles.recoReason}>{recommendation.reason}</Text>
                    </View>
                    <View style={styles.recoRight}>
                      <Text style={styles.recoPrice}>${recommendation.item.price.toFixed(2)}</Text>
                      <TouchableOpacity
                        style={styles.recoAddBtn}
                        onPress={() => addItem(recommendation.item, 1)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.recoAddText}>+ Add</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}

            <View style={styles.footer}>
              <View style={styles.totals}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Subtotal</Text>
                  <Text style={styles.totalValue}>${cart.total.toFixed(2)}</Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Tax (10%)</Text>
                  <Text style={styles.totalValue}>${(cart.total * 0.10).toFixed(2)}</Text>
                </View>
                <View style={[styles.totalRow, styles.grandTotal]}>
                  <Text style={styles.grandLabel}>Total</Text>
                  <Text style={styles.grandValue}>${(cart.total * 1.10).toFixed(2)}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.checkoutBtn}
                onPress={handleCheckout}
                activeOpacity={0.85}
              >
                <Ionicons name="checkmark-circle" size={20} color="#0a0a0a" />
                <Text style={styles.checkoutText}>
                  Place Order · {cart.itemCount} item{cart.itemCount !== 1 ? "s" : ""}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: "#141414",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
    borderBottomWidth: 0,
  },
  handleContainer: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 4,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#3a3a3a",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  title: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 4,
  },
  clearText: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: "600",
  },
  closeBtn: {
    padding: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 16,
  },
  itemList: {
    flex: 1,
  },
  itemListContent: {
    paddingVertical: 8,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#2a2a2a",
    padding: 16,
    gap: 12,
  },
  totals: {
    gap: 6,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  totalValue: {
    color: COLORS.text,
    fontSize: 13,
  },
  grandTotal: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#2a2a2a",
    marginTop: 2,
  },
  grandLabel: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "700",
  },
  grandValue: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: "800",
  },
  checkoutBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  checkoutText: {
    color: "#0a0a0a",
    fontSize: 16,
    fontWeight: "800",
  },
  recoCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: "rgba(212,168,83,0.08)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(212,168,83,0.25)",
    padding: 12,
  },
  recoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  recoLabel: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  recoBody: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recoInfo: {
    flex: 1,
    gap: 3,
  },
  recoName: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  recoReason: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 15,
  },
  recoRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  recoPrice: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: "700",
  },
  recoAddBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  recoAddText: {
    color: "#0a0a0a",
    fontSize: 12,
    fontWeight: "700",
  },
});
