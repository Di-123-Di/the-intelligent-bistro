import React, { createContext, useContext, useState, useEffect } from "react";
import { API_BASE_URL } from "../config/api";

const MenuContext = createContext(null);

export function MenuProvider({ children }) {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  async function fetchMenu() {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/menu`);
      const data = await res.json();
      setMenuItems(data.items);
      setCategories(data.categories);
    } catch (err) {
      setError("Failed to load menu. Please check your connection.");
      console.error("Menu fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <MenuContext.Provider value={{ menuItems, categories, loading, error, refetch: fetchMenu }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used within MenuProvider");
  return ctx;
}
