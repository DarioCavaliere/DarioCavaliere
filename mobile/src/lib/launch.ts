// The Daddolo+ switch. There is no fixed date: the app launches with it off.
// Off (EXPO_PUBLIC_PLUS unset): every feature is free, nothing mentions Daddolo+, the store SDK is never started.
// On  (EXPO_PUBLIC_PLUS=on in eas.json): free users see locked features and can subscribe.
// Turning it on needs a new store build, because Apple and Google review the first subscription with a new app version.
export const PLUS_LIVE = process.env.EXPO_PUBLIC_PLUS === 'on';
