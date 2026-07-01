import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';
import { fmtTime } from '../utils/helpers';
import { playTone, playSuccess } from '../utils/sound';

const TIME_OPTIONS = [
  { label: '15 MIN', mins: 15 },
  { label: '30 MIN', mins: 30 },
  { label: '45 MIN', mins: 45 },
  { label: '60 MIN', mins: 60 },
  { label: '90 MIN', mins: 90 },
  { label: '2 HRS',  mins: 120 },
];

export default function TaskDetail() {
  const { state, dispatch, showToast, showConfetti, showXpBurst } = useApp();
  const { tasks, user, dailyChallenge, detailTaskId } = state;

  const task = tasks.find(t => t._id === detailTaskId) || (dailyChallenge?._id === detailTaskId ? dailyChallenge : null);
  const isDone = user?.completedTasks?.some(t => t.taskId === detailTaskId) || false;
  const isDaily = dailyChallenge?._id === detailTaskId;

  const defaultMins = (() => {
    if (!task) return 60;
    const options = [15,30,45,60,90,120];
    return options.reduce((prev, curr) => Math.abs(curr - task.timeMin) < Math.abs(prev - task.timeMin) ? curr : prev);
  })();

  const [selectedMins, setSelectedMins] = useState(defaultMins);
  const [timerSecs, setTimerSecs] = useState(defaultMins * 60);
  const [totalSecs, setTotalSecs] = useState(defaultMins * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [status, setStatus] = useState('READY');
  const [saving, setSaving] = useState(false);
  const [localDone, setLocalDone] = useState(isDone);
  const intervalRef = useRef(null);

  useEffect(() => {
    setLocalDone(isDone);
  }, [isDone]);

  useEffect(() => {
    return () => clearInterval(intervalRef.current);
  }, []);

  function selectTime(mins) {
    clearInterval(intervalRef.current);
    setSelectedMins(mins);
    setTimerSecs(mins * 60);
    setTotalSecs(mins * 60);
    setRunning(false);
    setFinished(false);
    setStatus('READY');
    playTone(440, 0.08, 'square', 0.08);
  }

  function toggleTimer() {
    if (finished || localDone) return;
    if (running) {
      clearInterval(intervalRef.current);
      setRunning(false);
      setStatus('PAUSED');
    } else {
      startTimer();
    }
  }

  function startTimer() {
    if (timerSecs <= 0) return;
    setRunning(true);
    setStatus('RUNNING');
    intervalRef.current = setInterval(() => {
      setTimerSecs(prev => {
        const next = Math.max(0, prev - 1);
        const pct = totalSecs > 0 ? next / totalSecs : 0;
        if (pct <= 0.25) setStatus('TIME LOW!');
        else if (pct <= 0.5) setStatus(s => s === 'RUNNING' ? 'HALFWAY' : s);
        if (next <= 30 && next % 5 === 0) playTone(880, 0.05, 'sine', 0.06);
        if (next <= 0) {
          clearInterval(intervalRef.current);
          setRunning(false);
          setFinished(true);
          setStatus("TIME'S UP!");
          playSuccess();
          showConfetti();
          showToast("⏱ Time's up! Mark mission complete!", 'info');
        }
        return next;
      });
    }, 1000);
  }

  function resetTimer() {
    clearInterval(intervalRef.current);
    setTimerSecs(totalSecs);
    setRunning(false);
    setFinished(false);
    setStatus('READY');
    playTone(440, 0.08, 'square', 0.08);
  }

  async function completeFromDetail() {
    if (!task || localDone) return;
    clearInterval(intervalRef.current);
    setRunning(false);
    setSaving(true);
    try {
      const res = await api('POST', `/api/users/${user._id}/complete-task`, {
        taskId: task._id, title: task.title,
        category: task.category, xpEarned: task.xpReward, isDaily
      });
      dispatch({ type: 'SET_USER', payload: res.user });
      if (isDaily) dispatch({ type: 'SET_DAILY_DONE' });
      setLocalDone(true);
      showConfetti(); playSuccess(); showXpBurst(task.xpReward);
      showToast(`+${task.xpReward} XP — Mission Complete!`, 'success');
      if (res.leveledUp) setTimeout(() => dispatch({ type: 'SHOW_LEVEL_UP', payload: res.newLevel }), 700);
      if (res.newAchievements?.length) setTimeout(() => dispatch({ type: 'ADD_ACH_QUEUE', payload: res.newAchievements }), 1100);
    } catch (err) {
      showToast(err.message === 'Task already completed' ? 'Already completed!' : err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  if (!task) return <div className="page active"><div className="empty-state">Mission not found.</div></div>;

  const pct = totalSecs > 0 ? timerSecs / totalSecs : 0;
  const barClass = `pixel-progress-fill${pct <= 0.25 ? ' danger' : pct <= 0.5 ? ' warning' : finished ? ' done-fill' : ''}`;
  const statusClass = `pixel-clock-status${status === 'RUNNING' ? ' running' : status === 'TIME LOW!' ? ' danger' : status === "TIME'S UP!" ? ' done-status' : status === 'PAUSED' ? ' paused' : ''}`;
  const diffText = task.difficulty === 'easy' ? 'RECON' : task.difficulty === 'medium' ? 'ASSAULT' : 'ELITE';

  return (
    <section className="page active">
      <button className="pixel-back-btn ripple" onClick={() => dispatch({ type: 'NAVIGATE', payload: 'tasks' })}>
        ◀ BACK TO MISSIONS
      </button>

      <div className="pixel-detail-layout">
        <div className="pixel-info-panel">
          <div className="pixel-task-meta-row">
            <span className="pixel-category-tag">{task.category}</span>
            {isDaily && <span className="pixel-daily-badge">👑 DAILY</span>}
          </div>
          <h2 className="pixel-task-title">{task.title}</h2>
          <div className="pixel-stats-grid">
            <div className="pixel-stat-box">
              <div className="pixel-stat-label">DIFFICULTY</div>
              <div className={`pixel-stat-val diff-${task.difficulty}`}>{diffText}</div>
            </div>
            <div className="pixel-stat-box gold-box">
              <div className="pixel-stat-label">XP REWARD</div>
              <div className="pixel-stat-val gold">+{task.xpReward} XP</div>
            </div>
            <div className="pixel-stat-box">
              <div className="pixel-stat-label">CATEGORY</div>
              <div className="pixel-stat-val">{task.category}</div>
            </div>
            <div className="pixel-stat-box">
              <div className="pixel-stat-label">STATUS</div>
              <div className={`pixel-stat-val${localDone ? ' done-val' : ' avail-val'}`}>{localDone ? '✅ DONE' : 'AVAILABLE'}</div>
            </div>
          </div>
          <div className="pixel-desc-box">
            <div className="pixel-desc-label">MISSION BRIEF</div>
            <p className="pixel-desc-text">{task.description}</p>
          </div>
          <div className="pixel-tags-row">
            {(task.tags || []).map(tag => <span key={tag} className="pixel-tag">{tag}</span>)}
          </div>
        </div>

        <div className="pixel-timer-panel">
          <div className="pixel-panel-title">⏱ SELECT TIME</div>
          <div className="pixel-time-chips">
            {TIME_OPTIONS.map(opt => (
              <button
                key={opt.mins}
                className={`pixel-time-chip${selectedMins === opt.mins ? ' active' : ''}`}
                onClick={() => selectTime(opt.mins)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="pixel-clock-wrap">
            <div className="pixel-clock-screen">
              <div className="pixel-clock-scanlines"></div>
              <div className="pixel-clock-time">{fmtTime(timerSecs)}</div>
              <div className={statusClass}>{status}</div>
            </div>
            <div className="pixel-progress-wrap">
              <div className="pixel-progress-track">
                <div className={barClass} style={{ width: `${pct * 100}%` }}></div>
              </div>
              <div className="pixel-progress-labels">
                <span>START</span><span>END</span>
              </div>
            </div>
          </div>

          <div className="pixel-ctrl-row">
            <button className="pixel-ctrl-btn" onClick={resetTimer}>↺ RESET</button>
            <button
              className="pixel-play-btn ripple"
              onClick={toggleTimer}
              disabled={localDone || finished}
            >
              {running ? '⏸ PAUSE' : timerSecs < totalSecs && timerSecs > 0 ? '▶ RESUME' : '▶ START'}
            </button>
          </div>

          <button
            className={`pixel-complete-btn ripple${localDone ? ' done' : ''}`}
            onClick={completeFromDetail}
            disabled={localDone || saving}
          >
            {saving ? '⏳ SAVING...' : localDone ? '✅ MISSION COMPLETE' : '⚡ MARK MISSION COMPLETE'}
          </button>
        </div>
      </div>
    </section>
  );
}
