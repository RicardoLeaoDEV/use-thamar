import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PRICE } from '../config/store';
import type { Product } from '../types/product';
import { useStoreToast } from './StoreToastContext';

export interface BagItem {
  product: Product;
  quantity: number;
}

interface BagContextValue {
  items: BagItem[];
  totalItems: number;
  subtotal: number;
  lastAddedAt: number;
  isOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearBag: () => void;
  getItemQuantity: (productId: string) => number;
}

const BAG_STORAGE_KEY = 'use-thamar:bag:v1';

function readStoredBag(): BagItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is BagItem => {
      if (!entry || typeof entry !== 'object') return false;
      const candidate = entry as Partial<BagItem>;
      return (
        typeof candidate.quantity === 'number' &&
        candidate.quantity > 0 &&
        Boolean(candidate.product) &&
        typeof candidate.product?.id === 'string' &&
        typeof candidate.product?.name === 'string'
      );
    });
  } catch {
    return [];
  }
}

const BagContext = createContext<BagContextValue | null>(null);

export function BagProvider({ children }: { children: ReactNode }) {
  const { showToast } = useStoreToast();
  const [items, setItems] = useState<BagItem[]>(() => readStoredBag());
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [items]);

  const addItem = useCallback(
    (product: Product, quantity = 1) => {
      if (product.soldOut || quantity <= 0) return;
      setItems((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, product, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity }];
      });
      setLastAddedAt(Date.now());
      showToast('Adicionado à sacola', 'bag');
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.product.id !== productId);
      }
      return prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      );
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const getItemQuantity = useCallback(
    (productId: string) => {
      return items.find((item) => item.product.id === productId)?.quantity ?? 0;
    },
    [items]
  );

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.quantity * (item.product.price ?? PRICE),
        0
      ),
    [items]
  );

  const value: BagContextValue = {
    items,
    totalItems,
    subtotal,
    lastAddedAt,
    isOpen,
    openBag: () => setIsOpen(true),
    closeBag: () => setIsOpen(false),
    addItem,
    updateQuantity,
    removeItem,
    clearBag,
    getItemQuantity,
  };

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag(): BagContextValue {
  const ctx = useContext(BagContext);
  if (!ctx) {
    throw new Error('useBag must be used within BagProvider');
  }
  return ctx;
}
