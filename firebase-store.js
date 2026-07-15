// Photo Cloud Space Saver — shared config store, backed by Firestore.
//
// This is what makes the OAuth Client ID "set once by the admin, works for every
// visitor": admin.html writes the value to a single Firestore document, and every
// visitor (including index.html) reads that same document on load.
//
// If firebase-config.js still has placeholder values, Firebase is skipped entirely
// and callers fall back to the static config.js value (or "not configured").

import { firebaseConfig } from "./firebase-config.js";

const isConfigured = !!(firebaseConfig && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("REPLACE_"));

let fs = null; // { instance, doc, getDoc, setDoc } once Firebase is loaded

async function initFirebase() {
  if (!isConfigured || fs) return fs;
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const { getFirestore, doc, getDoc, setDoc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const app = initializeApp(firebaseConfig);
  fs = { instance: getFirestore(app), doc, getDoc, setDoc };
  return fs;
}

if (!isConfigured) {
  console.warn("[Photo Cloud Space Saver] Firebase is not configured yet — edit firebase-config.js with your project credentials.");
}

const CONFIG_COLLECTION = "config";
const CONFIG_DOC_ID = "app";

window.PhotoCloudConfig = {
  isFirebaseConfigured: isConfigured,

  async getClientId() {
    if (!isConfigured) return (window.APP_CONFIG && window.APP_CONFIG.clientId) || "";
    try {
      const { instance, doc, getDoc } = await initFirebase();
      const snap = await getDoc(doc(instance, CONFIG_COLLECTION, CONFIG_DOC_ID));
      const remote = snap.exists() ? snap.data().clientId : "";
      return remote || (window.APP_CONFIG && window.APP_CONFIG.clientId) || "";
    } catch (e) {
      console.warn("Firestore config fetch failed, falling back to config.js", e);
      return (window.APP_CONFIG && window.APP_CONFIG.clientId) || "";
    }
  },

  async setClientId(clientId) {
    if (!isConfigured) throw new Error("Firebase is not configured yet — edit firebase-config.js with your project credentials.");
    const { instance, doc, setDoc } = await initFirebase();
    await setDoc(doc(instance, CONFIG_COLLECTION, CONFIG_DOC_ID), { clientId, updatedAt: Date.now() }, { merge: true });
  },
};
