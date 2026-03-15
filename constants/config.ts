// Replace these with your actual credentials
export const SHOPIFY_DOMAIN = process.env.EXPO_PUBLIC_SHOPIFY_DOMAIN ?? 'your-store.myshopify.com';
export const SHOPIFY_STOREFRONT_TOKEN = process.env.EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN ?? '';

// Custom backend API base URL (e.g. your Vercel/Cloudflare Worker URL)
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'https://your-api.vercel.app';

// Cutoff hour (24h format, local time) — orders for next day close at this hour
export const ORDER_CUTOFF_HOUR = 14; // 2 PM

// Minimum meals required per delivery date
export const MIN_MEALS_PER_DAY = 2;
