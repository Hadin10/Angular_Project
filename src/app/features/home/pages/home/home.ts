import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../../../shared/services/cart.service';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private router = inject(Router);
  cartService = inject(CartService);

  products = this.cartService.getProducts();

  addToCart(product: any) {
    this.cartService.addToCart(product);
  }

  orderNow(product: any) {
    this.cartService.addToCart(product);
    this.router.navigate(['/order']);
  }

  detailsCart(product: any) {
    this.router.navigate(['/product', product.id]);
  }
}
