import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import CartItem from "../components/CartItem";

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
  green: "#5DC970",
  red: "#E85D5D",
};

const PREVIEW_COUNT = 3;

function OrderHistoryCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(order.placedAt);
  const timeStr = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateStr = date.toLocaleDateString([], { month: "short", day: "numeric" });
  const visibleItems = expanded ? order.items : order.items.slice(0, PREVIEW_COUNT);
  const hiddenCount = order.items.length - PREVIEW_COUNT;

  return (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderBadge}>
          <Ionicons name="checkmark-circle" size={14} color={COLORS.green} />
          <Text style={styles.orderBadgeText}>Order Placed</Text>
        </View>
        <Text style={styles.orderTime}>{dateStr} · {timeStr}</Text>
      </View>
      {visibleItems.map((item) => (
        <View key={item.id} style={styles.orderItem}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.orderItemImage} />
          ) : (
            <Text style={styles.orderItemEmoji}>{item.image}</Text>
          )}
          <Text style={styles.orderItemName} numberOfLines={1}>
            {item.quantity}× {item.name}
          </Text>
          <Text style={styles.orderItemPrice}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
        </View>
      ))}
      {hiddenCount > 0 && (
        <TouchableOpacity onPress={() => setExpanded((v) => !v)} activeOpacity={0.7}>
          <Text style={styles.expandText}>
            {expanded ? "Show less ▲" : `+${hiddenCount} more item${hiddenCount !== 1 ? "s" : ""} ▼`}
          </Text>
        </TouchableOpacity>
      )}
      <View style={styles.orderTotalSection}>
        <View style={styles.orderTotalRow}>
          <Text style={styles.orderTotalLabel}>Subtotal</Text>
          <Text style={styles.orderTotalMuted}>${order.total.toFixed(2)}</Text>
        </View>
        <View style={styles.orderTotalRow}>
          <Text style={styles.orderTotalLabel}>Tax (10%)</Text>
          <Text style={styles.orderTotalMuted}>${(order.total * 0.10).toFixed(2)}</Text>
        </View>
        <View style={[styles.orderTotalRow, styles.orderTotalFinal]}>
          <Text style={styles.orderTotalLabel}>Total paid</Text>
          <Text style={styles.orderTotalValue}>${(order.total * 1.10).toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
}

function AuthCard() {
  const { user, signIn, signUp, signOut, loading } = useAuth();
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const displayName = user?.user_metadata?.display_name || user?.email?.split("@")[0] || "";
  const canSubmit = email.trim() && password && (mode === "signin" || username.trim());

  useEffect(() => {
    if (!user) {
      setMode("signin");
      setEmail("");
      setPassword("");
      setUsername("");
    }
  }, [user]);

  const handleSignOut = () => {
    signOut();
    setMode("signin");
    setEmail("");
    setPassword("");
    setUsername("");
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const { error } = mode === "signin"
      ? await signIn(email.trim(), password)
      : await signUp(email.trim(), password, username.trim());
    setSubmitting(false);
    if (error) {
      Alert.alert("Error", error.message);
    }
  };

  const switchMode = () => {
    setMode(mode === "signin" ? "signup" : "signin");
    setPassword("");
    setUsername("");
  };

  if (loading) return null;

  if (user) {
    return (
      <View style={styles.authCard}>
        <View style={styles.authRow}>
          <Ionicons name="person-circle" size={18} color={COLORS.green} />
          <View style={{ flex: 1 }}>
            <Text style={styles.authEmail}>{displayName}</Text>
            <Text style={styles.authEmailSub} numberOfLines={1}>{user.email}</Text>
          </View>
          <TouchableOpacity onPress={handleSignOut} style={styles.signOutBtn}>
            <Text style={styles.signOutText}>Sign out</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.authHint}>Order history synced to your account</Text>
      </View>
    );
  }

  return (
    <View style={styles.authCard}>
      <Text style={styles.authTitle}>
        {mode === "signin" ? "Sign in to save your order history" : "Create an account"}
      </Text>
      <Text style={styles.authHint}>Optional — you can also order as a guest</Text>

      {mode === "signup" && (
        <TextInput
          style={styles.emailInput}
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
          placeholderTextColor={COLORS.muted}
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}
      <TextInput
        style={styles.emailInput}
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        placeholderTextColor={COLORS.muted}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.emailInput}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={COLORS.muted}
        secureTextEntry
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={[styles.magicBtn, styles.magicBtnFull, (!canSubmit || submitting) && styles.magicBtnDisabled]}
        onPress={handleSubmit}
        disabled={!canSubmit || submitting}
        activeOpacity={0.85}
      >
        {submitting ? (
          <ActivityIndicator size="small" color="#0a0a0a" />
        ) : (
          <Text style={styles.magicBtnText}>
            {mode === "signin" ? "Sign in" : "Create account"}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={switchMode}>
        <Text style={styles.authToggleText}>
          {mode === "signin"
            ? "Don't have an account? Sign up"
            : "Already have an account? Sign in"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CartScreen() {
  const { cart, clearCart, placeOrder } = useCart();
  const hasItems = cart.items.length > 0;
  const hasOrders = cart.orders && cart.orders.length > 0;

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
            Alert.alert("Order Placed!", "Thank you! Your order has been sent to the kitchen.");
          },
        },
      ]
    );
  };

  const handleClear = () => {
    Alert.alert("Clear Cart", "Remove all items?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: clearCart },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>

      <AuthCard />

      {/* Current Cart */}
      {hasItems && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Current Order</Text>
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
              <Ionicons name="trash-outline" size={15} color={COLORS.red} />
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          </View>

          {cart.items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${cart.total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (10%)</Text>
              <Text style={styles.summaryValue}>${(cart.total * 0.10).toFixed(2)}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${(cart.total * 1.10).toFixed(2)}</Text>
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
        </View>
      )}

      {!hasItems && !hasOrders && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>
            Browse the menu or ask the AI assistant to help you order
          </Text>
        </View>
      )}

      {/* Order History */}
      {hasOrders && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Order History</Text>
            <Text style={styles.sectionCount}>{cart.orders.length} order{cart.orders.length !== 1 ? "s" : ""}</Text>
          </View>
          {[...cart.orders].reverse().map((order) => (
            <OrderHistoryCard key={order.id} order={order} />
          ))}
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 10,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },
  sectionCount: {
    color: COLORS.muted,
    fontSize: 13,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  clearText: {
    color: COLORS.red,
    fontSize: 13,
    fontWeight: "600",
  },
  summary: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: 16,
    gap: 8,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  summaryValue: {
    color: COLORS.text,
    fontSize: 13,
  },
  totalRow: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 2,
  },
  totalLabel: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "700",
  },
  totalValue: {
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
    marginTop: 4,
  },
  checkoutText: {
    color: "#0a0a0a",
    fontSize: 16,
    fontWeight: "800",
  },
  emptyContainer: {
    paddingTop: 60,
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 8,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  orderCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  orderBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(93,201,112,0.1)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  orderBadgeText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "600",
  },
  orderTime: {
    color: COLORS.muted,
    fontSize: 12,
  },
  orderItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  orderItemEmoji: {
    fontSize: 18,
    width: 32,
    textAlign: "center",
  },
  orderItemImage: {
    width: 32,
    height: 32,
    borderRadius: 6,
    resizeMode: "cover",
  },
  orderItemName: {
    flex: 1,
    color: COLORS.text,
    fontSize: 13,
  },
  orderItemPrice: {
    color: COLORS.muted,
    fontSize: 13,
  },
  orderTotalSection: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 4,
    gap: 4,
  },
  orderTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  orderTotalFinal: {
    marginTop: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  orderTotalMuted: {
    color: COLORS.muted,
    fontSize: 13,
  },
  expandText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 2,
  },
  orderTotalLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },
  orderTotalValue: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: "700",
  },
  // Auth card
  authCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  authRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  authEmail: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  authEmailSub: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 1,
  },
  signOutBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  signOutText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  authTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "700",
  },
  authHint: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  emailInput: {
    backgroundColor: "#1e1e1e",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 8,
  },
  magicBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 11,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 90,
  },
  magicBtnFull: {
    marginTop: 10,
  },
  magicBtnDisabled: {
    backgroundColor: "#2a2a2a",
  },
  magicBtnText: {
    color: "#0a0a0a",
    fontSize: 14,
    fontWeight: "700",
  },
  authToggleText: {
    color: COLORS.gold,
    fontSize: 12,
    marginTop: 10,
    textAlign: "center",
  },
});
