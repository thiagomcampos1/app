const firebaseConfig = {
  apiKey: "AIzaSyDdY8lcPCh1zioWbQMkm7efEwgfFAn_7nU",
  authDomain: "laudo-cautelar-app.firebaseapp.com",
  projectId: "laudo-cautelar-app",
  storageBucket: "laudo-cautelar-app.firebasestorage.app",
  messagingSenderId: "1080550371563",
  appId: "1:1080550371563:web:84f7b3d5e09be323abceae"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();