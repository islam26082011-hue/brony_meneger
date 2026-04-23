// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAcM5IxTIHlurz4RlXikrfH0A5hP8y4CHg",
  authDomain: "im-genius-9c859.firebaseapp.com",
  projectId: "im-genius-9c859",
  storageBucket: "im-genius-9c859.firebasestorage.app",
  messagingSenderId: "100615634583",
  appId: "1:100615634583:web:12a6135c850bd0a487f3d2",
  measurementId: "G-00PY6RKNDT"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);