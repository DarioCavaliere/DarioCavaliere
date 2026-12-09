// Daddolo+ through the App Store and Google Play, managed by RevenueCat.
// Keys come from EXPO_PUBLIC_RC_IOS_KEY / EXPO_PUBLIC_RC_ANDROID_KEY (public SDK keys, safe in the app).
// Without a key (or on the web preview) the app runs in preview mode: nothing can be bought.
import { Platform } from 'react-native';
import { PLUS_LIVE } from './launch';

export const ENTITLEMENT = 'plus';
export const PRICES = { monthly: '€3.99', yearly: '€29.99' };   // shown until the store sends the real, local prices

const KEY = Platform.select({ ios: process.env.EXPO_PUBLIC_RC_IOS_KEY, android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY }) || '';
export const storeReady = PLUS_LIVE && !!KEY && Platform.OS !== 'web';   // never started before launch.ts switches Daddolo+ on

type Pkg = { identifier: string; packageType: string; product: { priceString: string } };
let Purchases: any = null;
let configured = false;

// RevenueCat (react-native-purchases) is left out of the launch build: Daddolo+ is off, and its iOS pod
// didn't install on Expo's build servers. When switching Daddolo+ on: `npx expo install react-native-purchases`,
// then make this return `(await import('react-native-purchases')).default`.
async function loadRevenueCat(): Promise<any> { return null; }

async function sdk() {
  if (!storeReady) return null;
  if (!Purchases) Purchases = await loadRevenueCat();
  if (!Purchases) return null;
  if (!configured) { Purchases.configure({ apiKey: KEY }); configured = true; }
  return Purchases;
}

const hasPlus = (info: any) => !!info?.entitlements?.active?.[ENTITLEMENT];

export async function checkPlus(): Promise<boolean> {
  const P = await sdk(); if (!P) return false;
  try { return hasPlus(await P.getCustomerInfo()); } catch { return false; }
}
export async function onPlusChange(cb: (plus: boolean) => void) {
  const P = await sdk(); if (!P) return;
  P.addCustomerInfoUpdateListener((info: any) => cb(hasPlus(info)));
}
export async function getPackages(): Promise<{ monthly?: Pkg; yearly?: Pkg }> {
  const P = await sdk(); if (!P) return {};
  try {
    const o = await P.getOfferings();
    const cur = o.current; if (!cur) return {};
    return { monthly: cur.monthly ?? undefined, yearly: cur.annual ?? undefined };
  } catch { return {}; }
}
export async function buy(pkg: Pkg): Promise<boolean> {
  const P = await sdk(); if (!P) return false;
  try { const r = await P.purchasePackage(pkg); return hasPlus(r.customerInfo); }
  catch (e: any) { if (e?.userCancelled) return false; throw e; }
}
export async function restore(): Promise<boolean> {
  const P = await sdk(); if (!P) return false;
  return hasPlus(await P.restorePurchases());
}
