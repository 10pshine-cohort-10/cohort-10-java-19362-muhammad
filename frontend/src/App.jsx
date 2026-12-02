import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiRequest, clearToken, getToken, setToken } from "./api";
import { getTokenExpiry, isTokenExpired } from "./auth";
import "./App.css";

function getRoute() {
  const route = window.location.hash.replace("#", "");
  return route || "/login";
}

function go(path) {
  window.location.hash = path;
}

function getErrorMessage(error) {
  return error?.message || "Something went wrong. Please try again.";
}

function AuthShell({ children, mode }) {
  return (
    <main className="auth-layout">
      <section className="brand-panel">
        <div className="brand-mark">C<span>•</span></div>
        <div className="brand-copy">
          <p className="eyebrow">CONTACT MANAGEMENT, SIMPLIFIED</p>
          <h1>All your connections.<br /><span>One clear view.</span></h1>
          <p className="brand-description">
            Keep your contacts organized, accessible, and ready whenever you need them.
          </p>
        </div>
        <div className="brand-footer">
          <span className="status-dot" /> Secure workspace
          <span className="footer-divider">·</span>
          Built for better connections
        </div>
        <div className="decor decor-one" />
        <div className="decor decor-two" />
      </section>

      <section className="form-panel">
        <div className="mobile-brand"><span className="brand-mark small">C<span>•</span></span> Contactly</div>
        <div className="form-wrap">
          {children}
        </div>
        <p className="form-footnote">
          {mode === "register" ? "Already have an account?" : "New to Contactly?"}{" "}
          <button className="text-link" onClick={() => go(mode === "register" ? "/login" : "/register")}>
            {mode === "register" ? "Sign in" : "Create an account"}
          </button>
        </p>
      </section>
    </main>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const forgotButtonRef = useRef(null);
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Modal band karo aur focus wapas "Forgot password?" button par bhejo
  const closeForgot = useCallback(() => {
    setForgotOpen(false);
    forgotButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!forgotOpen) return;

    // Modal khulte hi focus andar le jao
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeForgot();
        return;
      }

      // Tab key se focus modal ke andar hi ghoomta rahe
      if (event.key !== "Tab") return;
      const focusable = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [forgotOpen, closeForgot]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });

      if (!result?.token) {
        throw new Error("Login response did not contain a token. Check your backend response.");
      }

      setToken(result.token);
      onLogin();
      go("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="login">
      <div className="form-heading">
        <span className="form-kicker">WELCOME BACK</span>
        <h2>Sign in to your account</h2>
        <p>Enter your details to access your contact workspace.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email address</label>
        <div className="input-wrap">
          <span className="input-icon">✉</span>
          <input id="login-email" type="email" placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>

        <div className="label-row">
          <label htmlFor="login-password">Password</label>
          <button type="button" className="text-link forgot-link" ref={forgotButtonRef} onClick={() => setForgotOpen(true)}>
            Forgot password?
          </button>
        </div>
        <div className="input-wrap">
          <span className="input-icon">⌑</span>
          <input id="login-password" type={showPassword ? "text" : "password"}
            placeholder="Enter your password" value={password}
            onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
          <button type="button" className="show-password" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        {error && <div className="alert error-alert">{error}</div>}
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? <><span className="spinner" /> Signing in...</> : <>Sign in <span>→</span></>}
        </button>
      </form>

      {forgotOpen && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeForgot()}>
          <div
            className="modal"
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-title"
            aria-describedby="forgot-desc"
          >
            <button className="modal-close" ref={closeButtonRef} onClick={closeForgot} aria-label="Close">×</button>
            <div className="modal-icon" aria-hidden="true">✉</div>
            <h3 id="forgot-title">Reset your password</h3>
            <p id="forgot-desc">Password reset UI is ready. To send a reset email, your backend needs a forgot-password endpoint.</p>
            <button className="primary-button" onClick={closeForgot}>Got it</button>
          </div>
        </div>
      )}
    </AuthShell>
  );
}

function Register() {
  const [form, setForm] = useState({ firstname: "", lastname: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const result = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSuccess(typeof result === "string" ? result : result?.message || "Registration successful. You can now sign in.");
      setForm({ firstname: "", lastname: "", email: "", password: "" });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="register">
      <div className="form-heading">
        <span className="form-kicker">GET STARTED</span>
        <h2>Create your account</h2>
        <p>Set up your workspace in just a few details.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="two-fields">
          <div>
            <label htmlFor="firstname">First name</label>
            <div className="input-wrap">
              <input id="firstname" type="text" placeholder="First name" value={form.firstname}
                onChange={(e) => update("firstname", e.target.value)} autoComplete="given-name" required />
            </div>
          </div>
          <div>
            <label htmlFor="lastname">Last name</label>
            <div className="input-wrap">
              <input id="lastname" type="text" placeholder="Last name" value={form.lastname}
                onChange={(e) => update("lastname", e.target.value)} autoComplete="family-name" required />
            </div>
          </div>
        </div>

        <label htmlFor="register-email">Email address</label>
        <div className="input-wrap">
          <span className="input-icon">✉</span>
          <input id="register-email" type="email" placeholder="you@example.com" value={form.email}
            onChange={(e) => update("email", e.target.value)} autoComplete="email" required />
        </div>

        <label htmlFor="register-password">Password</label>
        <div className="input-wrap">
          <span className="input-icon">⌑</span>
          <input id="register-password" type="password" placeholder="At least 8 characters"
            value={form.password} onChange={(e) => update("password", e.target.value)}
            autoComplete="new-password" minLength={8} required />
        </div>
        <p className="field-hint">Use at least 8 characters.</p>

        {error && <div className="alert error-alert">{error}</div>}
        {success && <div className="alert success-alert">{success}</div>}
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? <><span className="spinner" /> Creating account...</> : <>Create account <span>→</span></>}
        </button>
      </form>
    </AuthShell>
  );
}

function normalizeContacts(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.contacts)) return data.contacts;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.content)) return data.content;
  return [];
}

function Dashboard({ onLogout }) {
  const [contacts, setContacts] = useState([]);
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/auth/allcontacts", { method: "GET" });
      setRawData(data);
      setContacts(normalizeContacts(data));
    } catch (err) {
      if (err.message) setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const displayContacts = useMemo(() => contacts.map((contact, index) => ({
    id: contact.id ?? contact.contactId ?? index + 1,
    name: contact.name || [contact.firstname, contact.lastname].filter(Boolean).join(" ") || contact.fullName || "Unnamed contact",
    email: contact.email || contact.emailAddress || "—",
    phone: contact.phone || contact.phoneNumber || contact.mobile || "—"
  })), [contacts]);

  return (
    <main className="dashboard-page">
      <header className="topbar">
        <div className="topbar-brand"><span className="brand-mark small">C<span>•</span></span> Contactly</div>
        <div className="topbar-right">
          <span className="user-avatar">U</span>
          <button className="logout-button" onClick={onLogout}>Log out <span>↗</span></button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <span className="form-kicker">YOUR WORKSPACE</span>
            <h1>Contacts</h1>
            <p>All your connections, organized in one place.</p>
          </div>
          <button className="refresh-button" onClick={loadContacts} disabled={loading}>
            <span>↻</span> Refresh
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-icon">◎</span>
            <div><span className="stat-label">Total contacts</span><strong>{loading ? "—" : displayContacts.length}</strong></div>
          </div>
          <div className="stat-card">
            <span className="stat-icon purple">◷</span>
            <div><span className="stat-label">Workspace status</span><strong className="status-text">Connected</strong></div>
          </div>
        </div>

        <section className="contacts-card">
          <div className="contacts-card-heading">
            <div><h2>All contacts</h2><p>Your saved contact directory</p></div>
            <span className="count-pill">{displayContacts.length} records</span>
          </div>

          {loading ? (
            <div className="empty-state"><span className="large-spinner" /><p>Loading your contacts...</p></div>
          ) : error ? (
            <div className="empty-state">
              <div className="empty-icon">!</div>
              <h3>Couldn't load contacts</h3>
              <p>{error}</p>
              <button className="secondary-button" onClick={loadContacts}>Try again</button>
            </div>
          ) : displayContacts.length > 0 ? (
            <div className="table-scroll">
              <table>
                <thead><tr><th>CONTACT</th><th>EMAIL</th><th>PHONE</th><th>ID</th></tr></thead>
                <tbody>
                  {displayContacts.map((contact) => (
                    <tr key={contact.id}>
                      <td><div className="contact-name"><span className="contact-avatar">{String(contact.name).charAt(0).toUpperCase()}</span>{contact.name}</div></td>
                      <td>{contact.email}</td><td>{contact.phone}</td><td className="muted-cell">#{contact.id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">◎</div>
              <h3>No contacts to show</h3>
              <p>The API responded successfully, but no contact array was found.</p>
              {rawData && <details className="raw-response"><summary>View API response</summary><pre>{JSON.stringify(rawData, null, 2)}</pre></details>}
            </div>
          )}
        </section>
        <p className="dashboard-note"><span className="status-dot" /> Your session is protected. Expired tokens will sign you out automatically.</p>
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(getRoute());
  const [authTick, setAuthTick] = useState(0);

  const handleLogout = useCallback(() => {
    clearToken();
    go("/login");
  }, []);

  // Hash navigation.
  useEffect(() => {
    const handleHashChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // API interceptor unauthorized event.
  useEffect(() => {
    const handleUnauthorized = () => handleLogout();
    const handleAuthChanged = () => setAuthTick((value) => value + 1);

    // Dusre tab mein token badle (login/logout) to yahan timer dobara lagao
    const handleStorage = (event) => {
      if (event.key === "token" || event.key === null) {
        setAuthTick((value) => value + 1);
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("auth:changed", handleAuthChanged);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("auth:changed", handleAuthChanged);
      window.removeEventListener("storage", handleStorage);
    };
  }, [handleLogout]);

  // Token expiry timer + tab re-focus check.
  useEffect(() => {
    const token = getToken();

    if (!token) {
      if (route === "/dashboard") go("/login");
      return;
    }

    if (isTokenExpired(token)) {
      handleLogout();
      return;
    }

    const expiry = getTokenExpiry(token);
    const timer = expiry
      ? window.setTimeout(() => {
          // Sirf tab logout karo jab stored token wohi ho jiske liye timer laga tha.
          // Warna dusre tab ka naya token delete ho jata.
          if (getToken() === token) {
            handleLogout();
          } else {
            setAuthTick((value) => value + 1);
          }
        }, Math.max(0, expiry - Date.now()))
      : null;

    const handleVisibility = () => {
      if (!document.hidden) {
        const currentToken = getToken();
        if (!currentToken || isTokenExpired(currentToken)) handleLogout();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [route, authTick, handleLogout]);

  if (route === "/register") return <Register />;
  if (route === "/dashboard") {
    const token = getToken();
    if (!token || isTokenExpired(token)) {
      return <Login onLogin={() => setAuthTick((value) => value + 1)} />;
    }
    return <Dashboard onLogout={handleLogout} />;
  }
  return <Login onLogin={() => setAuthTick((value) => value + 1)} />;
}