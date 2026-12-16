// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app"
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// Initialize Firebase
// Import the functions you need from the SDKs you need
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBPAodT1JXuYNX5bWeVHKNqsoPmf8kumYY",
  authDomain: "data-base-sbo-egi.firebaseapp.com",
  projectId: "data-base-sbo-egi",
  storageBucket: "data-base-sbo-egi.firebasestorage.app",
  messagingSenderId: "747600268084",
  appId: "1:747600268084:web:c6a8e80a0f9fb247fdb361",
  measurementId: "G-V2YDCBNJ56"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);