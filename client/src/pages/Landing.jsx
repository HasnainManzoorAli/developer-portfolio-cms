import { Link } from 'react-router-dom';

export default function Landing() {
    return (
        <div style={styles.page}>
            <div style={styles.gridBg} />

            <nav style={styles.nav}>
                <span style={styles.logo}>PORTFOLIO.CMS</span>
                <div style={styles.navLinks}>
                    <Link to="/login" style={styles.navLink}>Log in</Link>
                    <Link to="/signup" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                        Get started
                    </Link>
                </div>
            </nav>

            <main style={styles.hero}>
                <p style={styles.tag}>[ NO CODE REQUIRED ]</p>
                <h1 style={styles.headline}>
                    Your portfolio.<br />
                    <span style={styles.accent}>Deployed in minutes.</span>
                </h1>
                <p style={styles.subhead}>
                    Built for developers who'd rather ship projects than write HTML.
                    Fill out a form, pick a theme, get a live page at{' '}
                    <code style={styles.code}>yoursite.com/yourname</code>.
                </p>
                <div style={styles.ctaRow}>
                    <Link to="/signup" className="btn btn-primary" style={{ textDecoration: 'none', fontSize: 14, padding: '14px 28px' }}>
                        Build your portfolio →
                    </Link>
                </div>
            </main>

            <section style={styles.features}>
                <div style={styles.featureCard}>
                    <div style={styles.featureTag}>01</div>
                    <h3 style={styles.featureTitle}>Form-based builder</h3>
                    <p style={styles.featureDesc}>
                        Add your bio, projects, and skills through simple forms. No drag-and-drop, no friction.
                    </p>
                </div>
                <div style={styles.featureCard}>
                    <div style={styles.featureTag}>02</div>
                    <h3 style={styles.featureTitle}>Three distinct themes</h3>
                    <p style={styles.featureDesc}>
                        Terminal cyberpunk, editorial minimal, or raw brutalist. Switch anytime.
                    </p>
                </div>
                <div style={styles.featureCard}>
                    <div style={styles.featureTag}>03</div>
                    <h3 style={styles.featureTitle}>Instantly live</h3>
                    <p style={styles.featureDesc}>
                        Every change publishes immediately to your public page. Share the link anywhere.
                    </p>
                </div>
            </section>

            <footer style={styles.footer}>
                <p>Built for developers, by a developer.</p>
            </footer>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
    },
    gridBg: {
        position: 'fixed',
        inset: 0,
        backgroundImage:
            'linear-gradient(rgba(78, 232, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(78, 232, 255, 0.04) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        zIndex: -1,
        pointerEvents: 'none',
    },
    nav: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '24px 48px',
        maxWidth: 1100,
        margin: '0 auto',
    },
    logo: {
        fontFamily: 'var(--font-mono)',
        fontSize: 14,
        letterSpacing: '0.1em',
        color: 'var(--cyan)',
    },
    navLinks: {
        display: 'flex',
        gap: 20,
        alignItems: 'center',
    },
    navLink: {
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        color: 'var(--text-dim)',
        textDecoration: 'none',
    },
    hero: {
        maxWidth: 800,
        margin: '0 auto',
        textAlign: 'center',
        padding: '100px 24px 80px',
    },
    tag: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        letterSpacing: '0.2em',
        color: 'var(--violet)',
        marginBottom: 24,
    },
    headline: {
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(44px, 8vw, 76px)',
        lineHeight: 1.05,
        margin: '0 0 28px',
        letterSpacing: '0.01em',
    },
    accent: {
        color: 'var(--cyan)',
        textShadow: '0 0 24px rgba(78, 232, 255, 0.4)',
    },
    subhead: {
        fontSize: 18,
        color: 'var(--text-dim)',
        lineHeight: 1.6,
        margin: '0 0 40px',
        maxWidth: 560,
        marginLeft: 'auto',
        marginRight: 'auto',
    },
    code: {
        fontFamily: 'var(--font-mono)',
        color: 'var(--cyan)',
        background: 'var(--bg-panel-raised)',
        padding: '2px 8px',
        borderRadius: 4,
        fontSize: 15,
    },
    ctaRow: {
        display: 'flex',
        justifyContent: 'center',
    },
    features: {
        maxWidth: 1000,
        margin: '0 auto',
        padding: '0 24px 100px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: 24,
    },
    featureCard: {
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-glow)',
        borderRadius: 6,
        padding: 28,
    },
    featureTag: {
        fontFamily: 'var(--font-mono)',
        color: 'var(--violet)',
        fontSize: 13,
        marginBottom: 14,
    },
    featureTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: 22,
        margin: '0 0 10px',
        letterSpacing: '0.02em',
    },
    featureDesc: {
        color: 'var(--text-dim)',
        fontSize: 14.5,
        lineHeight: 1.6,
        margin: 0,
    },
    footer: {
        textAlign: 'center',
        padding: '32px 24px',
        borderTop: '1px dashed var(--border-glow)',
    },
};
