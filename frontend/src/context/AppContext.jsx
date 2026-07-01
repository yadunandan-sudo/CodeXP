import { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { api } from '../utils/api';
import { playSuccess, playLevelUp } from '../utils/sound';

const AppContext = createContext(null);

const initialState = {
  user: null,
  tasks: [],
  dailyChallenge: null,
  dailyDone: false,
  currentPage: 'dashboard',
  detailTaskId: null,
  hackerMode: false,
  toast: null,
  levelUp: null,
  achQueue: [],
  xpBurst: null,
  recInputs: { mood: 'great', energy: 'medium', time: '60' },
  loading: true,
  isAuthed: false,
  authPage: 'login',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER': return { ...state, user: action.payload };
    case 'SET_TASKS': return { ...state, tasks: action.payload };
    case 'SET_DAILY': return { ...state, dailyChallenge: action.payload.task, dailyDone: action.payload.done };
    case 'NAVIGATE': {
      const page = action.payload === 'roadmap' ? 'learning' : action.payload;
      return { ...state, currentPage: page, detailTaskId: action.taskId ?? state.detailTaskId };
    }
    case 'SET_DETAIL_TASK': return { ...state, detailTaskId: action.payload, currentPage: 'task-detail' };
    case 'SET_HACKER': {
      localStorage.setItem('xpcode_hacker', action.payload ? '1' : '0');
      return { ...state, hackerMode: action.payload };
    }
    case 'SHOW_TOAST': return { ...state, toast: { msg: action.msg, type: action.toastType } };
    case 'HIDE_TOAST': return { ...state, toast: null };
    case 'SHOW_LEVEL_UP': return { ...state, levelUp: action.payload };
    case 'HIDE_LEVEL_UP': return { ...state, levelUp: null };
    case 'ADD_ACH_QUEUE': return { ...state, achQueue: [...state.achQueue, ...action.payload] };
    case 'SHIFT_ACH_QUEUE': return { ...state, achQueue: state.achQueue.slice(1) };
    case 'SHOW_XP_BURST': return { ...state, xpBurst: action.payload };
    case 'HIDE_XP_BURST': return { ...state, xpBurst: null };
    case 'SET_REC_INPUTS': return { ...state, recInputs: { ...state.recInputs, ...action.payload } };
    case 'SET_LOADING': return { ...state, loading: action.payload };
    case 'SET_DAILY_DONE': return { ...state, dailyDone: true };
    case 'SET_AUTHED': return { ...state, isAuthed: action.payload };
    case 'SET_AUTH_PAGE': return { ...state, authPage: action.payload };
    case 'LOGOUT':
      localStorage.removeItem('xpcode_token');
      return {
        ...initialState,
        loading: false,
        isAuthed: false,
        hackerMode: state.hackerMode,
      };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    const hackerMode = localStorage.getItem('xpcode_hacker') === '1';
    if (hackerMode) dispatch({ type: 'SET_HACKER', payload: true });
    init();
  }, []);

  async function init() {
    const token = localStorage.getItem('xpcode_token');
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false });
      return;
    }
    try {
      const user = await api('GET', '/api/auth/me');
      dispatch({ type: 'SET_USER', payload: user });
      dispatch({ type: 'SET_AUTHED', payload: true });
      const [tasksData, dailyData] = await Promise.all([
        api('GET', '/api/tasks'),
        api('GET', '/api/tasks/daily'),
      ]);
      dispatch({ type: 'SET_TASKS', payload: tasksData.tasks });
      const today = new Date().toISOString().slice(0, 10);
      const done = user.dailyChallengeDate === today && user.dailyChallengeCompleted;
      dispatch({ type: 'SET_DAILY', payload: { task: dailyData.task, done } });
    } catch {
      localStorage.removeItem('xpcode_token');
      dispatch({ type: 'SET_AUTHED', payload: false });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }

  async function login(email, password) {
    const data = await api('POST', '/api/auth/login', { email, password });
    localStorage.setItem('xpcode_token', data.token);
    dispatch({ type: 'SET_USER', payload: data.user });
    dispatch({ type: 'SET_AUTHED', payload: true });
    dispatch({ type: 'SET_LOADING', payload: true });
    const [tasksData, dailyData] = await Promise.all([
      api('GET', '/api/tasks'),
      api('GET', '/api/tasks/daily'),
    ]);
    dispatch({ type: 'SET_TASKS', payload: tasksData.tasks });
    const today = new Date().toISOString().slice(0, 10);
    const done = data.user.dailyChallengeDate === today && data.user.dailyChallengeCompleted;
    dispatch({ type: 'SET_DAILY', payload: { task: dailyData.task, done } });
    dispatch({ type: 'SET_LOADING', payload: false });
  }

  async function register(email, password, name) {
    const data = await api('POST', '/api/auth/register', { email, password, name });
    localStorage.setItem('xpcode_token', data.token);
    dispatch({ type: 'SET_USER', payload: data.user });
    dispatch({ type: 'SET_AUTHED', payload: true });
    dispatch({ type: 'SET_LOADING', payload: true });
    const [tasksData, dailyData] = await Promise.all([
      api('GET', '/api/tasks'),
      api('GET', '/api/tasks/daily'),
    ]);
    dispatch({ type: 'SET_TASKS', payload: tasksData.tasks });
    dispatch({ type: 'SET_DAILY', payload: { task: dailyData.task, done: false } });
    dispatch({ type: 'SET_LOADING', payload: false });
  }

  function logout() {
    dispatch({ type: 'LOGOUT' });
  }

  function showToast(msg, type = 'info') {
    dispatch({ type: 'SHOW_TOAST', msg, toastType: type });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 3600);
  }

  function showXpBurst(amount) {
    dispatch({ type: 'SHOW_XP_BURST', payload: amount });
    setTimeout(() => dispatch({ type: 'HIDE_XP_BURST' }), 1200);
  }

  function showConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    const colors = ['#a855f7','#6366f1','#10b981','#f59e0b','#ef4444','#38bdf8','#fff'];
    for (let i = 0; i < 70; i++) {
      const el = document.createElement('div');
      el.className = 'confetti-piece';
      el.style.cssText = `left:${Math.random()*100}vw;background:${colors[Math.floor(Math.random()*colors.length)]};animation-duration:${0.9+Math.random()*1.2}s;animation-delay:${Math.random()*0.5}s;transform:rotate(${Math.random()*360}deg);width:${6+Math.random()*9}px;height:${6+Math.random()*9}px;border-radius:${Math.random()>0.5?'50%':'2px'}`;
      container.appendChild(el);
      setTimeout(() => el.remove(), 2400);
    }
  }

  async function completeTask(taskId, title, category, xpEarned, isDaily = false) {
    const res = await api('POST', `/api/users/${state.user._id}/complete-task`, { taskId, title, category, xpEarned, isDaily });
    dispatch({ type: 'SET_USER', payload: res.user });
    if (isDaily) dispatch({ type: 'SET_DAILY_DONE' });
    showConfetti();
    playSuccess();
    showXpBurst(xpEarned);
    showToast(`+${xpEarned} XP — Mission Complete!`, 'success');
    if (res.leveledUp) {
      setTimeout(() => {
        dispatch({ type: 'SHOW_LEVEL_UP', payload: res.newLevel });
        playLevelUp();
      }, 700);
    }
    if (res.newAchievements?.length) {
      setTimeout(() => dispatch({ type: 'ADD_ACH_QUEUE', payload: res.newAchievements }), 1100);
    }
    return res;
  }

  return (
    <AppContext.Provider value={{ state, dispatch, showToast, showXpBurst, showConfetti, completeTask, login, register, logout }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
