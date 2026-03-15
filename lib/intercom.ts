/**
 * Intercom integration shim.
 *
 * Setup steps:
 * 1. npm install @intercom/intercom-react-native
 * 2. Add to app.json plugins:
 *    ["@intercom/intercom-react-native", { "appId": "YOUR_APP_ID" }]
 * 3. Run: npx expo prebuild
 * 4. Replace the stubs below with real calls from the SDK.
 *
 * Docs: https://github.com/intercom/intercom-react-native
 */

// Replace stub with: import Intercom from '@intercom/intercom-react-native';

export async function loginIntercomUser(userId: string, phone: string) {
  // Intercom.loginUserWithUserAttributes({ userId, phone });
  console.log('[Intercom] loginUser', userId, phone);
}

export async function presentIntercomMessenger() {
  // Intercom.present();
  console.log('[Intercom] present messenger');
}

export async function logoutIntercomUser() {
  // Intercom.logout();
  console.log('[Intercom] logout');
}
