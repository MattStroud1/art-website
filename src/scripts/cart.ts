// Cart types
export interface CartItem {
  id: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
  slug: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// Cart storage key
const CART_KEY = 'art_shop_cart';

// Get cart from localStorage
export function getCart(): Cart {
  if (typeof window === 'undefined') {
    return { items: [], total: 0 };
  }

  try {
    const stored = localStorage.getItem(CART_KEY);
    if (stored) {
      const cart = JSON.parse(stored) as Cart;
      return cart;
    }
  } catch (e) {
    console.error('Error reading cart:', e);
  }

  return { items: [], total: 0 };
}

// Save cart to localStorage
export function saveCart(cart: Cart): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    // Dispatch custom event for UI updates
    window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }));
  } catch (e) {
    console.error('Error saving cart:', e);
  }
}

// Calculate cart total
function calculateTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Add item to cart
export function addToCart(item: Omit<CartItem, 'quantity'>): Cart {
  const cart = getCart();
  const existingIndex = cart.items.findIndex(i => i.id === item.id);

  if (existingIndex >= 0) {
    cart.items[existingIndex].quantity += 1;
  } else {
    cart.items.push({ ...item, quantity: 1 });
  }

  cart.total = calculateTotal(cart.items);
  saveCart(cart);
  return cart;
}

// Remove item from cart
export function removeFromCart(itemId: string): Cart {
  const cart = getCart();
  cart.items = cart.items.filter(item => item.id !== itemId);
  cart.total = calculateTotal(cart.items);
  saveCart(cart);
  return cart;
}

// Update item quantity
export function updateQuantity(itemId: string, quantity: number): Cart {
  const cart = getCart();
  const item = cart.items.find(i => i.id === itemId);

  if (item) {
    if (quantity <= 0) {
      return removeFromCart(itemId);
    }
    item.quantity = quantity;
  }

  cart.total = calculateTotal(cart.items);
  saveCart(cart);
  return cart;
}

// Clear cart
export function clearCart(): Cart {
  const emptyCart: Cart = { items: [], total: 0 };
  saveCart(emptyCart);
  return emptyCart;
}

// Get cart count
export function getCartCount(): number {
  const cart = getCart();
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

// Format price
export function formatPrice(price: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(price);
}
