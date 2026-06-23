import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not log in. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <Link to="/" style={styles.logo}>PORTFOLIO.CMS</Link>
                <h1 style={styles.title}>Log in</h1>
                <p style={styles.subtitle}>Welcome back. Pick up where you left off.</p>

                {error && <div className="error-banner">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="email">EMAIL</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>
                    <div className="field">
                        <label htmlFor="password">PASSWORD</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', padding: 14 }}>
                        {loading ? 'LOGGING IN...' : 'LOG IN →'}
                    </button>
                </form>

                <p style={styles.footerText}>
                    Don't have an account? <Link to="/signup" style={styles.link}>Sign up</Link>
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
        maxWidth: 400,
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
        fontSize: 36,
        margin: '20px 0 6px',
    },
    subtitle: {
        color: 'var(--text-dim)',
        fontSize: 14,
        margin: '0 0 28px',
    },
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
