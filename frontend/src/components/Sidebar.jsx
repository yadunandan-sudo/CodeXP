import { useApp } from '../context/AppContext';

const NAV = [
  { page: 'dashboard', label: 'HQ', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
  { page: 'tasks',     label: 'Missions', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg> },
  { page: 'learning',   label: 'Learn', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/><path d="M8 7h8M8 11h8M8 15h5"/></svg> },
  { page: 'achievements', label: 'Trophies', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>, badge: true },
  { page: 'recommend', label: 'AI Brain', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> },
  { page: 'history',   label: 'Log', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  { page: 'profile',   label: 'Profile', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const { currentPage, user } = state;
  const achCount = user?.achievements?.length || 0;
  const activePage =
    currentPage === 'task-detail' ? 'tasks' : currentPage === 'roadmap' ? 'learning' : currentPage;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {NAV.map(({ page, label, icon, badge }) => (
          <a
            key={page}
            className={`nav-item${activePage === page ? ' active' : ''}`}
            onClick={() => dispatch({ type: 'NAVIGATE', payload: page })}
          >
            {icon}
            <span>{label}</span>
            {badge && achCount > 0 && <span className="nav-badge">{achCount}</span>}
          </a>
        ))}
      </nav>
    </aside>
  );
}
