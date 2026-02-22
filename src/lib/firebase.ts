import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyD7KlxN05OoSCGHwjXhiiYyKF5bOXianLY",
    authDomain: "keysystem-d0b86-8df89.firebaseapp.com",
    projectId: "keysystem-d0b86-8df89",
    storageBucket: "keysystem-d0b86-8df89.firebasestorage.app",
    messagingSenderId: "1048409565735",
    appId: "1:1048409565735:web:5a9f5422826949490dfc02",
    measurementId: "G-GK1R043YTV"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
