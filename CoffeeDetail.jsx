import { useState, useCallback } from "react";
import { INITIAL_COFFEES } from "../data/constants";

// ─────────────────────────────────────────────
//  HOOK PRINCIPAL — gestion de l'état global
//  Toutes les données passent par ici.
//  localStorage = persistence entre sessions.
// ─────────────────────────────────────────────

const STORAGE_KEY = "terroir_coffees";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_COFFEES;
  } catch {
    return INITIAL_COFFEES;
  }
}

function saveToStorage(coffees) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coffees));
  } catch {}
}

export function useCoffees() {
  const [coffees, setCoffees] = useState(loadFromStorage);

  const update = useCallback((next) => {
    setCoffees(next);
    saveToStorage(next);
  }, []);

  const addCoffee = useCallback((coffee) => {
    const newCoffee = {
      ...coffee,
      id:       Date.now(),
      date:     new Date().toISOString().slice(0, 10),
      avgScore: parseFloat((coffee.score - 0.2 + Math.random() * 0.4).toFixed(1)),
    };
    update((prev) => [newCoffee, ...prev]);
    return newCoffee;
  }, [update]);

  const toggleFavorite = useCallback((id) => {
    update((prev) => prev.map((c) => c.id === id ? { ...c, favorite: !c.favorite } : c));
  }, [update]);

  const deleteCoffee = useCallback((id) => {
    update((prev) => prev.filter((c) => c.id !== id));
  }, [update]);

  const updateCoffee = useCallback((id, changes) => {
    update((prev) => prev.map((c) => c.id === id ? { ...c, ...changes } : c));
  }, [update]);

  // ── Statistiques calculées ──
  const stats = {
    total:      coffees.length,
    avgScore:   coffees.length
      ? (coffees.reduce((s, c) => s + c.score, 0) / coffees.length).toFixed(1)
      : "–",
    favorites:  coffees.filter((c) => c.favorite).length,
    topOrigin:  topKey(coffees, "origin"),
    topMethod:  topKey(coffees, "method"),
    topRoast:   topKey(coffees, "roast"),
    origins:    countBy(coffees, "origin"),
    methods:    countBy(coffees, "method"),
    roasters:   countBy(coffees, "roaster"),
  };

  return { coffees, addCoffee, toggleFavorite, deleteCoffee, updateCoffee, stats };
}

function countBy(arr, key) {
  return arr.reduce((acc, item) => {
    const v = item[key];
    if (v) acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {});
}

function topKey(arr, key) {
  const counts = countBy(arr, key);
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] ?? "–";
}
