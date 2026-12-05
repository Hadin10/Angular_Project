import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private supabase: SupabaseClient;
  constructor() {
    this.supabase = createClient(
      'https://xmoswxeyuxavbozkjzwz.supabase.co',
      'sb_publishable_kCJYOqh__YVdKqC2FWLFgA_Mjf1XUW5'
    );
  }

  get client(): SupabaseClient {
    return this.supabase;
  }
}