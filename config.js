/*
 * Photo Cloud Space Saver — site-wide configuration.
 *
 * This file ships as a static asset, so every visitor loads the same value —
 * no one needs to enter a Client ID themselves. Set it once here (or via
 * admin.html, which tells you to paste it here) and redeploy.
 *
 * The OAuth Web Client ID is a PUBLIC identifier, not a secret — this app
 * uses the browser token flow with no client secret, so it is safe to ship
 * in client-side code. Get one at https://console.cloud.google.com/apis/credentials
 */
window.APP_CONFIG = {
  clientId: ''
};
