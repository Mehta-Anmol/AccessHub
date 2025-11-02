import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCnYd95CPDOPEY6h0JbMWEzegSUrnQRuIg",
  authDomain: "accesshub-f7f65.firebaseapp.com",
  projectId: "accesshub-f7f65",
  storageBucket: "accesshub-f7f65.firebasestorage.app",
  messagingSenderId: "13016498161",
  appId: "1:13016498161:web:e618744eebf415217d8e50",
  measurementId: "G-N8VQ03LG1L",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Storage
export const storage = getStorage(app);

// Initialize Authentication
export const auth = getAuth(app);

export default app;
