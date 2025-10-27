import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyBRi8x6UqMkVz1U6z7Swjxo0PgijH5fe8o",
  authDomain: "roadmap-tracker-92d59.firebaseapp.com",
  projectId: "roadmap-tracker-92d59",
  storageBucket: "roadmap-tracker-92d59.firebasestorage.app",
  messagingSenderId: "957381263619",
  appId: "1:957381263619:web:5c92a08bbd10b3e49ea936",
  measurementId: "G-ELJCETCFRP"
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)