import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

// Configuração do Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCkpGWSSboZXx_Sp9_HGfbMLFfX5eDe4mU",
  authDomain: "shopping-list-fb21f.firebaseapp.com",
  databaseURL: "https://shopping-list-fb21f-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "shopping-list-fb21f",
  storageBucket: "shopping-list-fb21f.firebasestorage.app",
  messagingSenderId: "402693629453",
  appId: "1:402693629453:web:48ea6a454a14d8bd38d744",
  measurementId: "G-TG96PCHHB5"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);

