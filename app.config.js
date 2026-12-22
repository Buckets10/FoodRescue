// Kunci Google Maps dibaca dari environment, tidak ditulis di repo.
module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...config.plugins,
    'expo-background-task',
    ['react-native-maps', { androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY }],
  ],
});
