// Import the functions you need from the SDKs you need
import { initializeApp} from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDaRtWI1ofFsbT50cvwStP8Yze3-_usDJM",
  authDomain: "megaconstrucciones-bd.firebaseapp.com",
  databaseURL: "https://megaconstrucciones-bd-default-rtdb.firebaseio.com",
  projectId: "megaconstrucciones-bd",
  storageBucket: "megaconstrucciones-bd.firebasestorage.app",
  messagingSenderId: "747500918927",
  appId: "1:747500918927:web:e9fcd0d4300de2a30578fa",
  measurementId: "G-THS7BPKR86"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
