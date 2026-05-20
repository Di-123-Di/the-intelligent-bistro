import React, { useState, useRef, useCallback } from "react";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  SectionList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMenu } from "../context/MenuContext";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import MenuCard from "../components/MenuCard";
import DrinkCard from "../components/DrinkCard";
import CartSheet from "../components/CartSheet";

const COLORS = {
  bg: "#0a0a0a",
  surface: "#141414",
  border: "#2a2a2a",
  gold: "#D4A853",
  text: "#F5F0E8",
  muted: "#8A8A8A",
};

export default function MenuScreen() {
  const { menuItems, categories, loading, error, refetch } = useMenu();
  const { cart } = useCart();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState(null);
  const [cartVisible, setCartVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const listRef = useRef(null);

  const sections = categories.map((cat) => ({
    title: cat,
    data: menuItems.filter((item) => item.category === cat),
  }));

  const handleCategoryPress = useCallback(
    (cat) => {
      setActiveCategory(cat);
      const sectionIndex = categories.indexOf(cat);
      if (sectionIndex !== -1 && listRef.current) {
        listRef.current.scrollToLocation({
          sectionIndex,
          itemIndex: 0,
          viewOffset: 0,
          animated: true,
        });
      }
    },
    [categories]
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }) => {
      if (viewableItems.length > 0) {
        const topItem = viewableItems[0];
        if (topItem.section) {
          setActiveCategory(topItem.section.title);
        }
      }
    },
    []
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.gold} />
        <Text style={styles.loadingText}>Loading menu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorEmoji}>⚠️</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={refetch}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Our Menu</Text>
          <Text style={styles.subtitle}>{menuItems.length} items</Text>
        </View>
        {user ? (
          <TouchableOpacity
            style={styles.userBadge}
            onPress={() => Alert.alert(
              user.user_metadata?.display_name || user.email.split("@")[0],
              user.email,
              [
                { text: "Sign out", style: "destructive", onPress: signOut },
                { text: "Cancel", style: "cancel" },
              ]
            )}
            activeOpacity={0.8}
          >
            <Ionicons name="person-circle" size={14} color={COLORS.green} />
            <Text style={styles.userBadgeText} numberOfLines={1}>
              {user.user_metadata?.display_name || user.email.split("@")[0]}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.signInBtn} onPress={() => router.push("/(tabs)/cart")} activeOpacity={0.8}>
            <Ionicons name="person-outline" size={14} color="#0a0a0a" />
            <Text style={styles.signInBtnText}>Sign in</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryBar}
        contentContainerStyle={styles.categoryContent}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
            onPress={() => handleCategoryPress(cat)}
            activeOpacity={0.7}
          >
            <Text style={[styles.catText, activeCategory === cat && styles.catTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <SectionList
        ref={listRef}
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) =>
          item.category === "Bevande" ? <DrinkCard item={item} /> : <MenuCard item={item} />
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionCount}>{section.data.length}</Text>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 10 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.gold}
          />
        }
      />

      {cart.itemCount > 0 && (
        <TouchableOpacity
          style={styles.cartBar}
          onPress={() => setCartVisible(true)}
          activeOpacity={0.9}
        >
          <View style={styles.cartBarBadge}>
            <Text style={styles.cartBarBadgeText}>{cart.itemCount}</Text>
          </View>
          <Text style={styles.cartBarLabel}>View Cart</Text>
          <Text style={styles.cartBarTotal}>${cart.total.toFixed(2)}</Text>
        </TouchableOpacity>
      )}

      <CartSheet visible={cartVisible} onClose={() => setCartVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
  },
  signInBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  signInBtnText: {
    color: "#0a0a0a",
    fontSize: 13,
    fontWeight: "700",
  },
  userBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(93,201,112,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(93,201,112,0.25)",
    maxWidth: 120,
  },
  userBadgeText: {
    color: "#5DC970",
    fontSize: 12,
    fontWeight: "600",
  },
  categoryBar: {
    height: 56,
    marginBottom: 4,
  },
  categoryContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 6,
    alignItems: "center",
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#1e1e1e",
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  catChipActive: {
    backgroundColor: "rgba(212,168,83,0.2)",
    borderColor: COLORS.gold,
  },
  catText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  catTextActive: {
    color: COLORS.gold,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: "800",
  },
  sectionCount: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "500",
  },
  listContent: {
    paddingBottom: 100,
  },
  loadingText: {
    color: COLORS.muted,
    marginTop: 12,
  },
  errorEmoji: {
    fontSize: 40,
  },
  errorText: {
    color: COLORS.muted,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  retryButton: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: "#0a0a0a",
    fontWeight: "700",
  },
  cartBar: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: COLORS.gold,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cartBarBadge: {
    backgroundColor: "#0a0a0a",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
    marginRight: 10,
  },
  cartBarBadgeText: {
    color: COLORS.gold,
    fontSize: 12,
    fontWeight: "800",
  },
  cartBarLabel: {
    flex: 1,
    color: "#0a0a0a",
    fontSize: 16,
    fontWeight: "700",
  },
  cartBarTotal: {
    color: "#0a0a0a",
    fontSize: 17,
    fontWeight: "800",
  },
});
