import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBpDP_R6Qmd8R9GfU_O91Fdh8E9gKhm0gc",
  authDomain: "info3172-project2.firebaseapp.com",
  databaseURL: "https://info3172-project2-default-rtdb.firebaseio.com",
  projectId: "info3172-project2",
  storageBucket: "info3172-project2.firebasestorage.app",
  messagingSenderId: "388314126559",
  appId: "1:388314126559:web:14148feeeef2cef78b316a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);