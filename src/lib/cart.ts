'use client';

import { useSyncExternalStore } from 'react';
import { maxCartUnits, uuidPattern } from './business';

const storageKey = 'divevzla-cart';
const event = 'divevzla:cart';
export const cartOpenEvent = 'divevzla:open-cart';
let memory = '{}';
let memoryOnly = false;

export type Cart = Record<string, number>;

function snapshot() {
  if (memoryOnly) return memory;
  try { return localStorage.getItem(storageKey) ?? memory; } catch { return memory; }
}

function subscribe(listener: () => void) {
  window.addEventListener(event, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(event, listener);
    window.removeEventListener('storage', listener);
  };
}

function read(serialized: string): Cart {
  try {
    const data = JSON.parse(serialized);
    return Object.fromEntries(Object.entries(data).filter(([id, count]) =>
      uuidPattern.test(id) && typeof count === 'number' && Number.isInteger(count) && count >= 1 && count <= maxCartUnits).slice(0, 20)) as Cart;
  } catch {
    return {};
  }
}

export function useCart() {
  return read(useSyncExternalStore(subscribe, snapshot, () => '{}'));
}

export function setCartQuantity(id: string, quantity: number) {
  const cart = read(snapshot());
  if (quantity <= 0) delete cart[id];
  else {
    if (!cart[id] && Object.keys(cart).length >= 20) return false;
    cart[id] = Math.min(quantity, maxCartUnits);
  }
  save(cart);
  return true;
}

export function addCartUnits(id: string, quantity: number, max: number) {
  const cart = read(snapshot());
  const next = (cart[id] ?? 0) + quantity;
  return next <= max && setCartQuantity(id, next);
}

export function openCart() {
  window.dispatchEvent(new Event(cartOpenEvent));
}

export function clearPurchased(lines: Cart) {
  const cart = read(snapshot());
  for (const [id, quantity] of Object.entries(lines)) {
    const remainder = (cart[id] ?? 0) - quantity;
    if (remainder > 0) cart[id] = remainder;
    else delete cart[id];
  }
  save(cart);
}

function save(cart: Cart) {
  memory = JSON.stringify(cart);
  try { localStorage.setItem(storageKey, memory); } catch { memoryOnly = true; }
  window.dispatchEvent(new Event(event));
}
