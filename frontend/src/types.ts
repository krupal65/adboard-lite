export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  platform: 'google' | 'facebook';
  status: 'active' | 'paused' | 'ended';
  daily_budget: number;
  owner_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Metric {
  id: number;
  campaign_id: string;
  impressions: number;
  clicks: number;
  spend_micros: number;
  conversions: number;
  captured_at: string;
}

export interface WSEvent<T = any> {
  event: string;
  data: T;
  sent_at: string;
}
