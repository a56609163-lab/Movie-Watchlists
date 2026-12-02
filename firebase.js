
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import { getAuth } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import { getFirestore } from
  "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCiYZHOM5O0P23WpqbMoUTu72sF3u5Vh1U",
  authDomain: "movie-watch-lists.firebaseapp.com",
  projectId: "movie-watch-lists",
  storageBucket: "movie-watch-lists.firebasestorage.app",
  messagingSenderId: "958408360300",
  appId: "1:958408360300:web:9b152e07d3770612cdf349" 
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
