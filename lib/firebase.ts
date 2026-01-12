
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA7SUl6o3j4E_IHhNgyoE5qp7na7-cbGVk",
  authDomain: "zenith-habit-tracker-85569.firebaseapp.com",
  projectId: "zenith-habit-tracker-85569",
  storageBucket: "zenith-habit-tracker-85569.firebasestorage.app",
  messagingSenderId: "302835956626",
  appId: "1:302835956626:web:2a063723d55d43d6d11f4b",
  measurementId: "G-5CW3VL5BH4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
