import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "erp-golfier-balloons",
  appId: "1:314712685405:web:593748db7d139c52a806b4",
  storageBucket: "erp-golfier-balloons.firebasestorage.app",
  apiKey: "AIzaSyCZlMdsJxn5Ic6UtfBzRi7QtdU8YX7dFak",
  authDomain: "erp-golfier-balloons.firebaseapp.com",
  messagingSenderId: "314712685405",
  projectNumber: "314712685405"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
