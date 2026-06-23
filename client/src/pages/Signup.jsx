import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function Signup() {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [usernameStatus, setUsernameStatus] = useState(null); // null | 'checking' | 'available' | 'taken'
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();
    const debounceRef = useRef(null);

    useEffect(() => {
        if (!username || username.length < 3) {
            setUsernameStatus(null);
            return;
        }
        setUsernameStatus('checking');
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            try {
                const { data } = await api.get(`/auth/check-username/${encodeURIComponent(username)}`);
                setUsernameStatus(data.available ? 'available' : 'taken');
            } catch {
                setUsernameStatus(null);
            }
        }, 400);
        return () => clearTimeout(debounceRef.current);
    }, [username]);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        if (usernameStatus === 'taken') {
            setError('That username is already taken. Please choose another.');
            return;
        }

        setLoading(true);
        try {
            await signup(email, password, username, fullName);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not create account. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <Link to="/" style={styles.logo}>PORTFOLIO.CMS</Link>
                <h1 style={styles.title}>Create your portfolio</h1>
                <p style={styles.subtitle}>Takes about two minutes. No credit card.</p>

                {error && <div className="error-banner">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="fullName">FULL NAME</label>
                        <input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Hasnain Manzoor Ali"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="email">EMAIL</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="password">PASSWORD</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                            required
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="username">USERNAME (this becomes your URL)</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value.toLowerCase())}
                            placeholder="hasnain"
                            pattern="[a-z0-9-]{3,50}"
                            required
                        />
                        {username && (
                            <div style={styles.usernamePreview}>
                                <span style={{ color: 'var(--text-dim)' }}>yoursite.com/</span>
                                <span style={{ color: 'var(--cyan)' }}>{username}</span>
                                {usernameStatus === 'checking' && <span style={styles.statusDim}> · checking...</span>}
                                {usernameStatus === 'available' && <span style={styles.statusOk}> · available ✓</span>}
                                {usernameStatus === 'taken' && <span style={styles.statusBad}> · taken ✗</span>}
                            </div>
                        )}
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || usernameStatus === 'taken'}
                        style={{ width: '100%', padding: 14, marginTop: 6 }}
                    >
                        {loading ? 'CREATING...' : 'CREATE PORTFOLIO →'}
                    </button>
                </form>

                <p style={styles.footerText}>
                    Already have an account? <Link to="/login" style={styles.link}>Log in</Link>
                </p>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        width: '100%',
        maxWidth: 420,
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-glow)',
        borderRadius: 8,
        padding: 36,
    },
    logo: {
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        color: 'var(--cyan)',
        textDecoration: 'none',
        letterSpacing: '0.1em',
    },
    title: {
        fontFamily: 'var(--font-display)',
        fontSize: 32,
        margin: '20px 0 6px',
    },
    subtitle: {
        color: 'var(--text-dim)',
        fontSize: 14,
        margin: '0 0 28px',
    },
    usernamePreview: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12.5,
        marginTop: 2,
    },
    statusDim: { color: 'var(--text-dim)' },
    statusOk: { color: 'var(--success)' },
    statusBad: { color: 'var(--danger)' },
    footerText: {
        textAlign: 'center',
        fontSize: 13,
        color: 'var(--text-dim)',
        marginTop: 24,
    },
    link: {
        color: 'var(--cyan)',
        textDecoration: 'none',
    },
};
