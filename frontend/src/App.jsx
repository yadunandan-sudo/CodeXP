import { useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import HUD from "./components/HUD";
import Sidebar from "./components/Sidebar";
import Toast from "./components/Toast";
import LevelUpOverlay from "./components/LevelUpOverlay";
import AchievementPopup from "./components/AchievementPopup";
import XpBurst from "./components/XpBurst";
import Dashboard from "./pages/Dashboard";
import Missions from "./pages/Missions";
import TaskDetail from "./pages/TaskDetail";
import Trophies from "./pages/Trophies";
import Learning from "./pages/Learning";
import History from "./pages/History";
import AIBrain from "./pages/AIBrain";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";

function AppContent() {
  const { state } = useApp();
  const { currentPage, hackerMode, loading, isAuthed, authPage } = state;

  useEffect(() => {
    document.body.classList.toggle("hacker", hackerMode);
  }, [hackerMode]);

  useEffect(() => {
    // ==================== CUSTOM CURSOR ====================
    function initCustomCursor() {
      const cursorDot = document.getElementById("cursor-dot");
      const cursorRing = document.getElementById("cursor-ring");

      if (!cursorDot || !cursorRing) {
        setTimeout(initCustomCursor, 500);
        return;
      }

      let mouseX = window.innerWidth / 2;
      let mouseY = window.innerHeight / 2;
      let ringX = mouseX;
      let ringY = mouseY;

      document.documentElement.style.cursor = "none";

      document.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursorDot.style.left = mouseX + "px";
        cursorDot.style.top = mouseY + "px";
      });

      function animateRing() {
        ringX += (mouseX - ringX) * 0.15;
        ringY += (mouseY - ringY) * 0.15;
        cursorRing.style.left = ringX + "px";
        cursorRing.style.top = ringY + "px";
        requestAnimationFrame(animateRing);
      }
      animateRing();
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initCustomCursor);
    } else {
      initCustomCursor();
    }

    // ==================== SOUND SYSTEM ====================
    let audioCtx;

    function getAudioCtx() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      return audioCtx;
    }

    function playTone(freq, duration, type = "sine", vol = 0.18, delay = 0) {
      try {
        const ctx = getAudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = vol;

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + delay);
        gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + delay + duration,
        );

        osc.stop(ctx.currentTime + delay + duration + 0.1);
      } catch (e) {
        console.log("Sound error:", e);
      }
    }

    // Sound functions
    window.playHover = () => playTone(680, 0.04, "sine", 0.05);
    window.playClick = () => {
      playTone(440, 0.08, "square", 0.12);
      playTone(880, 0.12, "square", 0.08, 0.05);
    };
    window.playSuccess = () => {
      [523, 659, 784, 1047].forEach((f, i) =>
        playTone(f, 0.15, "sine", 0.18, i * 0.08),
      );
    };
    window.playLevelUp = () => {
      [
        [261, 0],
        [329, 0.1],
        [392, 0.2],
        [523, 0.3],
        [659, 0.5],
        [784, 0.6],
        [1047, 0.75],
      ].forEach(([f, d]) => playTone(f, 0.3, "triangle", 0.15, d));
    };

    // Event listeners for sounds
    const handleMouseOver = (e) => {
      if (
        e.target.closest(
          "button, .task-card, .nav-item, .chip, .filter-btn, .complete-btn, .timer-open-btn",
        )
      ) {
        window.playHover();
      }
    };

    const handleClick = (e) => {
      if (e.target.closest("button, .task-card, .nav-item, .complete-btn")) {
        window.playClick();
      }
    };

    document.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("click", handleClick);

    // Cleanup
    return () => {
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("click", handleClick);
    };
  }, []);
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
        }}
      >
        <div className="loading-spinner">Loading XPCode…</div>
      </div>
    );
  }

  if (!isAuthed) {
    return (
      <>
        <div id="grain"></div>
        <div id="cursor-dot"></div>
        <div id="cursor-ring"></div>
        {authPage === "login" ? <Login /> : <Register />}
      </>
    );
  }

  return (
    <>
      <div id="grain"></div>
      <div id="cursor-dot"></div>
      <div id="cursor-ring"></div>

      <HUD />

      <div id="app">
        <Sidebar />
        <main className="main-content">
          {currentPage === "dashboard" && <Dashboard />}
          {currentPage === "tasks" && <Missions />}
          {currentPage === "task-detail" && <TaskDetail />}
          {currentPage === "learning" && <Learning />}
          {currentPage === "achievements" && <Trophies />}
          {currentPage === "recommend" && <AIBrain />}
          {currentPage === "history" && <History />}
          {currentPage === "profile" && <Profile />}
        </main>
      </div>

      <LevelUpOverlay />
      <AchievementPopup />
      <XpBurst />
      <Toast />
      <div id="confetti-container"></div>
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
