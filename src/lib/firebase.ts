// FILE: lib/firebase.ts
// PURPOSE: Initializes and configures the Firebase connection.

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, runTransaction, writeBatch, doc, getDoc, setDoc, onSnapshot, collection, addDoc, updateDoc, deleteDoc, getDocs } from "firebase/firestore";

// This configuration uses the credentials you provided.
const firebaseConfig = {
  apiKey: "AIzaSyC97FrIpYy_NpJR9G36h7ZpvClRPXUJMEc",
  authDomain: "stocksyncbd.firebaseapp.com",
  projectId: "stocksyncbd",
  storageBucket: "stocksyncbd.appspot.com",
  messagingSenderId: "535663702434",
  appId: "1:535663702434:web:9c1f94d9716a63cd3102fb",
  measurementId: "G-MDKZDTKD9Y"
};

// Initialize Firebase safely for both client and server environments.
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

// Export all the necessary Firebase services to be used throughout the app.
export { 
    db, 
    auth, 
    runTransaction, 
    writeBatch, 
    doc, 
    getDoc, 
    setDoc, 
    onSnapshot, 
    collection, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    getDocs, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
};
