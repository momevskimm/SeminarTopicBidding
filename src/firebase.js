// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyC9oQhlJx5c5mvKpfEQ5T4-oCnffiWJHOU",
    authDomain: "seminarbidding.firebaseapp.com",
    projectId: "seminarbidding",
    storageBucket: "seminarbidding.firebasestorage.app",
    messagingSenderId: "485096540382",
    appId: "1:485096540382:web:899b62fabdbebb09a45a4f",
    measurementId: "G-YM2J7GWQ39"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;