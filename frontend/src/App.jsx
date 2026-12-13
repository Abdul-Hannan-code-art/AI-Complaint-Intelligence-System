import React, { useEffect, useState } from 'react';
import { api } from './js/api.js';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  LogOut,
  Search,
  ShieldCheck,
  Sparkles,
  RefreshCw
} from 'lucide-react';

function App() {
  const [auth, setAuth] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('admin@demo.com');
  const [password, setPassword] = useState('Admin123!');
  const [name, setName] = useState('');
  const [page, setPage] = useState('overview');
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [pageNo, setPageNo] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('WiFi not working in computer lab');
  const [description, setDescription] = useState(
    'The internet connection is not working in the computer lab and students cannot access the online portal.'
  );
  const [department, setDepartment] = useState('Computer Science');
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    try {
      const r =
        mode === 'login'
          ? await api.post('/auth/login', { email, password })
          : await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', r.data.token);
      localStorage.setItem('user', JSON.stringify(r.data.user));
      setAuth(r.data.user);
      setMessage('Welcome back.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not sign in. Check the backend and database.');
    }
  }

  function logout() {
    localStorage.clear();
    setAuth(null);
    setStats(null);
    setItems([]);
    setPage('overview');
  }

  async function load() {
    if (!auth) return;
    try {
      const r = await api.get(`/complaints?page=${pageNo}&limit=10`);
      setItems(r.data.items);
      setTotalPages(r.data.pages || 1);
      setTotalItems(r.data.total || 0);
      if (auth.role === 'admin') {
        const s = await api.get('/analytics/summary');
        setStats(s.data);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to load data.');
    }
  }

  useEffect(() => {
    load();
  }, [auth, pageNo]);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const r = await api.post('/complaints', { title, description, department });
      setMessage(
        `Complaint submitted. AI classified it as ${r.data.complaint.category} / ${r.data.complaint.priority}. Similar matches: ${r.data.similar.length}.`
      );
      setPage('complaints');
      setPageNo(1);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Submission failed.');
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(c, status) {
    try {
      await api.patch(`/complaints/${c._id}/status`, { status, version: c.version });
      setMessage('Complaint status updated.');
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed. Refresh the list.');
    }
  }

  if (!auth) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="brand-mark">
            <Sparkles />
          </div>
          <p className="eyebrow">CAMPUS SERVICE INTELLIGENCE</p>
          <h1>
            Resolve<span>AI</span>
          </h1>
          <p className="muted">A smarter way to raise, track and resolve complaints.</p>
          <form onSubmit={login}>
            {mode === 'register' && (
              <label>
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  pattern="[A-Za-z ]+"
                  title="Name must contain alphabetic characters and spaces only (no numbers)."
                  minLength="2"
                  maxLength="100"
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength="8"
              />
            </label>
            <button className="primary full">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>
          <button className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create a student account' : 'Back to sign in'}
          </button>
          <p className="hint">Demo admin: admin@demo.com / Admin123! · Student: user@demo.com / User123!</p>
          {message && <p className="notice">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <Sparkles size={19} />
          </div>
          <div>
            <b>ResolveAI</b>
            <small>COMPLAINT INTELLIGENCE</small>
          </div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <button className={page === 'overview' ? 'nav active' : 'nav'} onClick={() => setPage('overview')}>
          <LayoutDashboard size={18} />
          Overview
        </button>
        <button className={page === 'complaints' ? 'nav active' : 'nav'} onClick={() => setPage('complaints')}>
          <ClipboardList size={18} /> {auth.role === 'admin' ? 'All complaints' : 'My complaints'}
        </button>
        {auth.role === 'user' && (
          <button className={page === 'new' ? 'nav active' : 'nav'} onClick={() => setPage('new')}>
            <PlusCircle size={18} />
            Submit complaint
          </button>
        )}
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">{auth.name?.[0] || 'U'}</div>
            <div>
              <b>{auth.name}</b>
              <small>{auth.role.toUpperCase()}</small>
            </div>
          </div>
          <button className="nav" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">CAMPUS SUPPORT PORTAL</span>
            <h2>
              {page === 'new'
                ? 'Submit a complaint'
                : page === 'complaints'
                ? 'Complaint management'
                : 'Overview'}
            </h2>
          </div>
          <div className="top-right">
            <span className="live-dot" /> System online{' '}
            <button className="icon-btn" onClick={load}>
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        {message && (
          <div className="notice" onClick={() => setMessage('')}>
            {message} <span>×</span>
          </div>
        )}

        {page === 'new' && (
          <section className="panel form-panel">
            <div className="section-heading">
              <div>
                <h3>Tell us what happened</h3>
                <p>Our local AI engine will categorize and prioritize your complaint.</p>
              </div>
              <span className="ai-tag">
                <Sparkles size={14} /> AI assisted
              </span>
            </div>
            <form onSubmit={submit}>
              <label>
                Complaint title
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  minLength="5"
                  maxLength="120"
                  required
                />
              </label>
              <label>
                Department
                <input value={department} onChange={(e) => setDepartment(e.target.value)} />
              </label>
              <label>
                Description
                <textarea
                  rows="6"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  minLength="10"
                  maxLength="3000"
                  required
                />
              </label>
              <div className="form-footer">
                <span className="muted">Category and priority are assigned automatically.</span>
                <button className="primary" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit complaint'}
                </button>
              </div>
            </form>
          </section>
        )}

        {page === 'overview' && (
          <>
            <div className="welcome">
              <div>
                <h3>{auth.role === 'admin' ? 'Operations overview' : 'Welcome to your support hub'}</h3>
                <p>
                  {auth.role === 'admin'
                    ? 'Monitor service requests and identify recurring campus issues.'
                    : 'Submit an issue and follow its progress from one place.'}
                </p>
              </div>
              {auth.role === 'user' && (
                <button className="primary" onClick={() => setPage('new')}>
                  <PlusCircle size={17} /> New complaint
                </button>
              )}
            </div>

            {auth.role === 'admin' ? (
              <>
                <div className="stats-grid">
                  <Stat label="Total complaints" value={stats?.total ?? '—'} icon={<ClipboardList />} />
                  <Stat
                    label="Open complaints"
                    value={stats?.byStatus?.find((x) => x._id === 'Open')?.count ?? 0}
                    icon={<Search />}
                  />
                  <Stat
                    label="In progress"
                    value={stats?.byStatus?.find((x) => x._id === 'In Progress')?.count ?? 0}
                    icon={<RefreshCw />}
                  />
                  <Stat
                    label="Resolved"
                    value={stats?.byStatus?.find((x) => x._id === 'Resolved')?.count ?? 0}
                    icon={<ShieldCheck />}
                  />
                </div>

                <section className="panel">
                  <div className="section-heading">
                    <div>
                      <h3>Recent complaints</h3>
                      <p>Latest submissions across the campus</p>
                    </div>
                    <button className="text-btn" onClick={() => setPage('complaints')}>
                      View all →
                    </button>
                  </div>
                  <ComplaintTable items={stats?.recent || []} admin={false} />
                </section>

                <section className="panel">
                  <h3>Complaint status report (Aggregation Pipeline)</h3>
                  <div className="status-bars">
                    {(stats?.byStatus || []).map((x) => (
                      <div className="bar-row" key={x._id}>
                        <span>{x._id}</span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.min(100, (x.count / Math.max(1, stats.total)) * 100)}%`
                            }}
                          />
                        </div>
                        <b>{x.count}</b>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="panel">
                  <h3>Complaints by category (Aggregation Pipeline)</h3>
                  <div className="status-bars">
                    {(stats?.byCategory || []).map((x) => (
                      <div className="bar-row" key={x._id}>
                        <span>{x._id}</span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${Math.min(100, (x.count / Math.max(1, stats.total)) * 100)}%`
                            }}
                          />
                        </div>
                        <b>{x.count}</b>
                      </div>
                    ))}
                  </div>
                </section>
              </>
            ) : (
              <section className="panel">
                <div className="section-heading">
                  <div>
                    <h3>Your latest complaints</h3>
                    <p>Track updates from the support team.</p>
                  </div>
                  <button className="text-btn" onClick={() => setPage('complaints')}>
                    View all →
                  </button>
                </div>
                <ComplaintTable items={items.slice(0, 5)} />
              </section>
            )}
          </>
        )}

        {page === 'complaints' && (
          <section className="panel">
            <div className="section-heading">
              <div>
                <h3>{auth.role === 'admin' ? 'All complaints' : 'Your complaints'}</h3>
                <p>Review and track submitted service requests.</p>
              </div>
              <span className="count-pill">{totalItems.toLocaleString()} total</span>
            </div>
            <ComplaintTable items={items} admin={auth.role === 'admin'} onStatus={changeStatus} />
            <div className="pagination">
              <button disabled={pageNo <= 1} onClick={() => setPageNo(pageNo - 1)}>
                ← Previous
              </button>
              <span>
                Page {pageNo} of {totalPages.toLocaleString()}
              </span>
              <button disabled={pageNo >= totalPages} onClick={() => setPageNo(pageNo + 1)}>
                Next →
              </button>
            </div>
          </section>
        )}

        <footer>ResolveAI · Academic project demonstration · Local database intelligence</footer>
      </main>
    </div>
  );
}

function Stat({ label, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <span>{label}</span>
      <strong>{typeof value === 'number' ? value.toLocaleString() : value}</strong>
    </div>
  );
}

function ComplaintTable({ items, admin, onStatus }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Complaint</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            {admin && <th>Update status</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c._id}>
              <td>
                <b>{c.title}</b>
                <small>{new Date(c.createdAt).toLocaleDateString()}</small>
              </td>
              <td>{c.category}</td>
              <td>
                <span className={'priority ' + (c.priority || '').toLowerCase()}>{c.priority}</span>
              </td>
              <td>
                <span className="status">{c.status}</span>
              </td>
              {admin && (
                <td>
                  <select value={c.status} onChange={(e) => onStatus(c, e.target.value)}>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                    <option>Rejected</option>
                  </select>
                </td>
              )}
            </tr>
          ))}
          {!items.length && (
            <tr>
              <td colSpan="5" className="empty">
                No complaints to display yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;