import React, { createContext, useContext, useReducer, useCallback, useEffect, useState } from "react";
import { supabase } from "../config/supabase";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
  orders: [],
};

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((i) => i.id === action.item.id);
      let newItems;
      if (existing) {
        newItems = state.items.map((i) =>
          i.id === action.item.id
            ? { ...i, quantity: i.quantity + (action.quantity || 1) }
            : i
        );
      } else {
        newItems = [
          ...state.items,
          { ...action.item, quantity: action.quantity || 1 },
        ];
      }
      return computeTotals({ ...state, items: newItems });
    }

    case "REMOVE_ITEM": {
      const newItems = state.items.filter((i) => i.id !== action.itemId);
      return computeTotals({ ...state, items: newItems });
    }

    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        const newItems = state.items.filter((i) => i.id !== action.itemId);
        return computeTotals({ ...state, items: newItems });
      }
      const newItems = state.items.map((i) =>
        i.id === action.itemId ? { ...i, quantity: action.quantity } : i
      );
      return computeTotals({ ...state, items: newItems });
    }

    case "PLACE_ORDER": {
      const order = {
        id: Date.now().toString(),
        items: state.items,
        total: state.total,
        placedAt: new Date().toISOString(),
      };
      return { ...initialState, orders: [...state.orders, order] };
    }

    case "CLEAR_CART":
      return { ...initialState, orders: state.orders };

    default:
      return state;
  }
}

function computeTotals(state) {
  const total = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
  return { ...state, total, itemCount };
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialState);
  const [cloudOrders, setCloudOrders] = useState([]);
  const { user } = useAuth();

  // Fetch orders from Supabase when user logs in
  useEffect(() => {
    if (!user) {
      setCloudOrders([]);
      return;
    }
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("placed_at", { ascending: false })
      .then(({ data }) => {
        if (data) {
          const mapped = data.map((row) => ({
            id: row.id,
            items: row.items,
            total: parseFloat(row.total),
            placedAt: row.placed_at,
          }));
          setCloudOrders(mapped);
        }
      });
  }, [user]);

  const addItem = useCallback((item, quantity = 1) => {
    dispatch({ type: "ADD_ITEM", item, quantity });
  }, []);

  const removeItem = useCallback((itemId) => {
    dispatch({ type: "REMOVE_ITEM", itemId });
  }, []);

  const updateQuantity = useCallback((itemId, quantity) => {
    dispatch({ type: "UPDATE_QUANTITY", itemId, quantity });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const placeOrder = useCallback(async (currentCart) => {
    if (user) {
      const { data, error } = await supabase.from("orders").insert({
        user_id: user.id,
        items: currentCart.items,
        total: currentCart.total,
      }).select().single();

      if (!error && data) {
        const newOrder = {
          id: data.id,
          items: data.items,
          total: parseFloat(data.total),
          placedAt: data.placed_at,
        };
        setCloudOrders((prev) => [newOrder, ...prev]);
      }
    }
    dispatch({ type: "PLACE_ORDER" });
  }, [user]);

  const applyAIActions = useCallback(
    (actions, menuItems) => {
      actions.forEach((action) => {
        const menuItem = menuItems.find((m) => m.id === action.itemId);
        switch (action.type) {
          case "ADD_ITEM":
            if (menuItem) addItem(menuItem, action.quantity || 1);
            break;
          case "REMOVE_ITEM":
            if (menuItem) removeItem(action.itemId);
            break;
          case "UPDATE_QUANTITY":
            if (menuItem) updateQuantity(action.itemId, action.quantity);
            break;
          case "CLEAR_CART":
            clearCart();
            break;
        }
      });
    },
    [addItem, removeItem, updateQuantity, clearCart]
  );

  const allOrders = user ? cloudOrders : [];

  return (
    <CartContext.Provider
      value={{ cart: { ...cart, orders: allOrders }, addItem, removeItem, updateQuantity, clearCart, placeOrder, applyAIActions }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
