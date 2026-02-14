import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyARs87GzRmKrLGMPxSBIIkZw9b3mIYaRBo",
  authDomain: "tabbup-148b1.firebaseapp.com",
  databaseURL: "https://tabbup-148b1-default-rtdb.firebaseio.com",
  projectId: "tabbup-148b1",
  storageBucket: "tabbup-148b1.firebasestorage.app",
  messagingSenderId: "276193988776",
  appId: "1:276193988776:web:ee0cc4a1bd46dd5f21f29d",
  measurementId: "G-VWM27FST54"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

// Persistencia
setPersistence(auth, browserLocalPersistence).catch((error) => {
  console.log('Persistence error:', error);
});
