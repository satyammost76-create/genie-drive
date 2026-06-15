import React, { useState, useEffect } from "react";
import DriveApp from "./DriveApp";
import Login from "./component/Login";
import axios from "axios"; // Axios zaroori hai data lane ke liye
import "./App.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark");
  
  // ✨ Nayi States: User ka plan aur email store karne ke liye
  const [userPlan, setUserPlan] = useState("FREE");
  const [userEmail, setUserEmail] = useState("");

  // 📡 User Profile fetch karne ka function
  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.get("http://localhost:8080/api/users/me", {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("Backend se plan aaya:", res.data.plan);
      setUserPlan(res.data.plan); // DB se 'PREMIUM' aayega
      setUserEmail(res.data.email);
    } catch (err) {
      console.error("User data load nahi hua:", err);
    }
  };

  useEffect(() => {
    document.body.className = darkMode ? "dark" : "";
    localStorage.setItem("theme", darkMode ? "dark" : "light");
    
    // Agar login hai toh data fetch karo
    if (loggedIn) {
      fetchUserData();
    }
  }, [darkMode, loggedIn]);

  return (
    <div className={`app-root ${darkMode ? "dark" : ""}`}>
      {loggedIn ? (
        <DriveApp
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          userPlan={userPlan}    // 👈 Ye PREMIUM pass karega
          userEmail={userEmail}  // 👈 Ye Email pass karega
        />
      ) : (
        <Login onLogin={() => setLoggedIn(true)} />
      )}
    </div>
  );
}

export default App;