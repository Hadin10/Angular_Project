import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../../../shared/services/cart.service';
import { SupabaseService } from '../../../../core/services/supabase.service';
@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css',
})
export class OrderForm {
  cartService = inject(CartService);
  private router = inject(Router);
  private supabaseService = inject(SupabaseService);
  name = '';
  address = '';
  mobile = '';

  isSubmitting = signal(false);
  submitStatus = signal<'idle' | 'success' | 'error'>('idle');
  errorMessage = signal('');

  
  async onSubmit() {
    if (!this.name.trim() || !this.address.trim() || !this.mobile.trim()) {
      this.errorMessage.set('Please fill in all fields.');
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    this.submitStatus.set('idle');

    try {
      const cartItems = this.cartService.items();

      // totalPrice already includes delivery charges
      const totalPrice = this.cartService.totalPrice();

      const discount = 0;
      const totalAmount = totalPrice;
      const netAmount = totalAmount - discount;

      // Insert order into Supabase
      const { data: order, error: insertError } =
        await this.supabaseService.client
          .from('orders')
          .insert({
            customer_name: this.name.trim(),
            address: this.address.trim(),
            mobile: this.mobile.trim(),
            total_amount: totalAmount,
            discount: discount,
            net_amount: netAmount
          })
          .select('id')
          .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      // Use actual database-generated order ID
      const orderId = order.id;

      const itemLines = cartItems.length
        ? cartItems
            .map(
              item =>
                `• ${item.name} x${item.quantity} = ৳${item.price * item.quantity}`
            )
            .join('\n')
        : '(Direct order - no cart items)';

      const orderDate = new Date().toLocaleString('en-BD', {
        timeZone: 'Asia/Dhaka'
      });

      const message = `
  ===========================
        NEW ORDER RECEIVED
  ===========================
  Order ID   : ${orderId}
  Date       : ${orderDate}
  ---------------------------
  CUSTOMER INFO
  ---------------------------
  Name       : ${this.name}
  Mobile     : ${this.mobile}
  Address    : ${this.address}
  ---------------------------
  ORDER ITEMS
  ---------------------------
  ${itemLines}
  ---------------------------
  TOTAL      : ৳${totalAmount}
  DISCOUNT   : ৳${discount}
  NET AMOUNT : ৳${netAmount}
  ===========================
      `.trim();

      const emailPayload = {
        service_id: 'service_4h4fxxo',
        template_id: 'template_9kvqpin',
        user_id: 'EGm8ZRtC6SV8CyyIn',
        template_params: {
          title: orderId,
          message: message
        }
      };

      // Send confirmation email
      try {
        const response = await fetch(
          'https://api.emailjs.com/api/v1.0/email/send',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(emailPayload)
          }
        );

        if (!response.ok) {
          throw new Error('Confirmation email could not be sent.');
        }
      } catch {
        this.errorMessage.set(
          'Your order was saved, but the confirmation email could not be sent.'
        );
      }

      this.cartService.clearCart();
      this.submitStatus.set('success');

    } catch (err: unknown) {
      this.submitStatus.set('error');

      this.errorMessage.set(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }


  goHome() {
    this.router.navigate(['/']);
  }

  goCart() {
    this.router.navigate(['/cart']);
  }
}
