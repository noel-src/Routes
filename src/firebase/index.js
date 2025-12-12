
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"; // banco de dados
import { getAuth } from "firebase/auth"; // autenticação

const firebaseConfig = {
  apiKey: "AIzaSyD900qQHskZQjj6j53aFQIuZoztWU0Hzyc",
  authDomain: "uni-routes.firebaseapp.com",
  projectId: "uni-routes",
  storageBucket: "uni-routes.firebasestorage.app",
  messagingSenderId: "342821131585",
  appId: "1:342821131585:web:52daa0f08055d79edebdc0",
  measurementId: "G-Q012BBS89C"
};


const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app); // exporta Firestore
export const auth = getAuth(app);     // exporta Auth