// Adds sign-in to the settings in app.json.
// Apple: the "Sign in with Apple" capability (EAS turns it on for the App ID when it builds).
// Google: needs the app's iOS client ID from Firebase (a public ID, not a secret), set as EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
// together with EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in eas.json. Until they're set, the app builds without the Google button.
module.exports = ({ config }) => {
  const iosClient = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '';
  const plugins = [
    ...config.plugins,
    'expo-apple-authentication',
    ['expo-image-picker', { photosPermission: 'Daddolo opens your photos only when you choose a profile picture.', cameraPermission: false, microphonePermission: false }],
  ];
  if (iosClient) plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme: 'com.googleusercontent.apps.' + iosClient.replace('.apps.googleusercontent.com', '') }]);
  return { ...config, ios: { ...config.ios, usesAppleSignIn: true }, plugins };
};
