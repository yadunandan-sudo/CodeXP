import { useApp } from '../context/AppContext';

export default function Toast() {
  const { state } = useApp();
  const { toast } = state;
  if (!toast) return <div id="toast" className="toast"></div>;
  return <div id="toast" className={`toast show ${toast.type}`}>{toast.msg}</div>;
}
