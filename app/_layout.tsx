import { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../store/auth';
import { getToken } from '../lib/api';
import { registerForPushNotifications } from '../lib/notifications';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60_000 } },
});

export default function RootLayout() {
  const login = useAuthStore((s) => s.login);
  const phone = useAuthStore((s) => s.phone);

  // Restore session from secure storage on app launch
  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (token) {
        login(token, phone ?? '');
        registerForPushNotifications(); // non-blocking
        router.replace('/(tabs)/menu');
      } else {
        router.replace('/(auth)/phone');
      }
    })();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
