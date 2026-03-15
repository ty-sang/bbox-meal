import { createStorefrontApiClient } from '@shopify/storefront-api-client';
import { SHOPIFY_DOMAIN, SHOPIFY_STOREFRONT_TOKEN } from '../constants/config';

export const shopifyClient = createStorefrontApiClient({
  storeDomain: SHOPIFY_DOMAIN,
  apiVersion: '2024-10',
  publicAccessToken: SHOPIFY_STOREFRONT_TOKEN,
});

// ─── GraphQL Queries ──────────────────────────────────────────────────────────

export const MENU_QUERY = `
  query MenuByDate($tag: String!) {
    products(first: 20, query: $tag) {
      edges {
        node {
          id
          title
          description
          handle
          tags
          images(first: 1) {
            edges {
              node { url altText }
            }
          }
          variants(first: 1) {
            edges {
              node {
                id
                price { amount currencyCode }
                availableForSale
              }
            }
          }
        }
      }
    }
  }
`;

export const CUSTOMER_ORDERS_QUERY = `
  query CustomerOrders($customerAccessToken: String!, $first: Int!, $after: String) {
    customer(customerAccessToken: $customerAccessToken) {
      orders(first: $first, after: $after, sortKey: PROCESSED_AT, reverse: true) {
        edges {
          cursor
          node {
            id
            orderNumber
            processedAt
            financialStatus
            fulfillmentStatus
            totalPrice { amount currencyCode }
            lineItems(first: 20) {
              edges {
                node {
                  title
                  quantity
                  originalTotalPrice { amount currencyCode }
                  customAttributes { key value }
                }
              }
            }
          }
        }
        pageInfo { hasNextPage }
      }
    }
  }
`;

export const CUSTOMER_ACCESS_TOKEN_CREATE = `
  mutation CustomerAccessTokenCreate($input: CustomerAccessTokenCreateInput!) {
    customerAccessTokenCreate(input: $input) {
      customerAccessToken { accessToken expiresAt }
      customerUserErrors { code field message }
    }
  }
`;

export const CUSTOMER_CREATE = `
  mutation CustomerCreate($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer { id email phone }
      customerUserErrors { code field message }
    }
  }
`;
