import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../constants/config';

const TOKEN_KEY = 'auth_token';

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export function sendOtp(phone: string) {
  return request<{ success: boolean }>('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export function verifyOtp(phone: string, code: string) {
  return request<{ token: string; isNew: boolean }>('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ phone, code }),
  });
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface CreateOrdersPayload {
  groups: Array<{
    deliveryDate: string;
    items: Array<{ variantId: string; quantity: number; mealTitle: string }>;
  }>;
  addressId: string;
  discountCode?: string;
}

export function createOrders(payload: CreateOrdersPayload) {
  return request<{ orderIds: string[] }>('/api/orders/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ─── Points ───────────────────────────────────────────────────────────────────

export function getPoints() {
  return request<{ balance: number; history: PointEntry[] }>('/api/points');
}

export interface PointEntry {
  id: string;
  amount: number;
  description: string;
  createdAt: string;
}

// ─── Push Notifications ───────────────────────────────────────────────────────

export function registerPushToken(token: string) {
  return request<{ success: boolean }>('/api/push/register', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
}

// ─── Preferences ─────────────────────────────────────────────────────────────

export interface Preferences {
  tastes: string[];
  avoidIngredients: string[];
}

export function getPreferences() {
  return request<Preferences>('/api/preferences');
}

export function savePreferences(prefs: Preferences) {
  return request<{ success: boolean }>('/api/preferences', {
    method: 'PUT',
    body: JSON.stringify(prefs),
  });
}
