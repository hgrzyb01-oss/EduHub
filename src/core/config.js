export const PLATFORM_CONFIG = {
  name: "NaukaPRO",
  version: "2.2.0",
  defaultBrand: "medical",
  dailyXpGoal: 60,
  xpPerLevel: 100,
  difficultyXp: {
    easy: 20,
    standard: 30,
    hard: 45
  },
  brands: {
    medical: { id: "medical", name: "NaukaPRO Medical", active: true },
    care: { id: "care", name: "NaukaPRO Care", active: false },
    it: { id: "it", name: "NaukaPRO IT", active: false },
    business: { id: "business", name: "NaukaPRO Business", active: false },
    schools: { id: "schools", name: "NaukaPRO Schools", active: false }
  },
  viewTitles: {
    catalog: "Wybierz swój kierunek",
    study: "Strefa Nauki (MED.14)",
    simulator: "Symulator MED.14",
    progress: "Postępy i plan",
    tips: "Wskazówki do nauki",
    profile: "Mój profil"
  }
};

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCV2VOxaNeoCd4tzA8GBGReiUGLbz58Aso",
  authDomain: "edu-hub-d5c3c.firebaseapp.com",
  projectId: "edu-hub-d5c3c",
  storageBucket: "edu-hub-d5c3c.firebasestorage.app",
  messagingSenderId: "611031886983",
  appId: "1:611031886983:web:9e3298ed930c2766d79c22"
};
