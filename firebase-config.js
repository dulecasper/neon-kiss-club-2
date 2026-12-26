const firebaseConfig = {
  apiKey: "AIzaSyDBVQbHqSXmenr-88bMgjB10dFLBQ-zm78",
  authDomain: "https://firebaseapp.com",
  databaseURL: "https://firebaseio.com",
  projectId: "neon-kiss-club-2",
  storageBucket: "neon-kiss-club-2.firebasestorage.app",
  messagingSenderId: "361603772648",
  appId: "1:361603772648:web:ab150ad2bcd8a7a78e595d"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
