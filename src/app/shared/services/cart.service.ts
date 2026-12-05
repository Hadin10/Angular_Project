import { Injectable, signal, computed } from '@angular/core';
export interface Product {
  id: number;
  name: string;
  price: number;
  discount: number;
  unit: string;
  rating: unknown[];
  image: string;
  details?: string;
}
export interface CartItem {
  id: number;
  name: string;
  price: number;
  discount?: number;
  unit: string;
  image: string;
  
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartItems = signal<CartItem[]>([]);

  // Public readable signals
  items = this.cartItems.asReadonly();

  totalCount = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.quantity, 0)
  );

  totalPrice = computed(() =>
    this.cartItems().reduce((sum, item) => sum + item.price * item.quantity + 80, 0)
  );

  addToCart(product: Omit<CartItem, 'quantity'>) {
    this.cartItems.update((items) => {
      const existing = items.find((i) => i.id === product.id);
      if (existing) {
        alert(product.name + " is already exist");
        return [...items];
      }
      alert(product.name + " is Added");
      return [...items, { ...product, quantity: 1 }];
    });
  }

  products : Product[] = [
    { id: 1,  name: 'সুন্দরবনের মধু',  price: 1250, discount: 1400, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture1.png' },
    { id: 2,  name: 'সরিষা ফুলের মধু',  price: 800, discount: 1000, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture2.png' },
    { id: 3,  name: 'হানি নাটস',  price: 1500, discount: 1600, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture3.png' },
    // { id: 4,  name: 'কাজু বাদাম',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture4.png' },
    // { id: 5,  name: 'কাঠ বাদাম',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture5.png' },
    // { id: 6,  name: 'পেস্তা বাদাম',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture6.png' },
    // { id: 7,  name: 'চিনা বাদাম',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture7.png' },
    // { id: 8,  name: 'আখরোট',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture8.png' },
    // { id: 9,  name: 'সরিষার তেল',  price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture9.png' },
    // { id: 10, name: 'চিয়া সিড', price: 50, discount: 60, unit: 'kg', rating: Array.from({ length: 5 }), image: 'images/picture10.png' },
    { id: 11, name: 'থ্রী পিছ', price: 800, discount: 1000, unit: 'piece', rating: Array.from({ length: 5 }), image: 'images/picture11.jpg' },
    { id: 12, name: 'থ্রী পিছ', price: 800, discount: 1000, unit: 'piece', rating: Array.from({ length: 5 }), image: 'images/picture12.jpg' },
  ];
  getProducts(): Product[];
  getProducts(id: number): Product | undefined;
  getProducts(id?: number): Product[] | Product | undefined {
    if (id === undefined) {
      return this.products;
    }

    return this.products.find(x => x.id === id);
  }

  removeFromCart(id: number) {
    this.cartItems.update((items) => items.filter((i) => i.id !== id));
  }

  updateQuantity(id: number, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(id);
      return;
    }
    this.cartItems.update((items) =>
      items.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  }

  clearCart() {
    this.cartItems.set([]);
  }
}
