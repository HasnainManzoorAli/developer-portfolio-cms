import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

import ProfileTab from '../components/ProfileTab';
import ProjectsTab from '../components/ProjectsTab';
import SkillsTab from '../components/SkillsTab';
import ThemeTab from '../components/ThemeTab';

const TABS = [
    { id: 'profile', label: 'PROFILE' },
    { id: 'projects', label: 'PROJECTS' },
    { id: 'skills', label: 'SKILLS' },
    { id: 'theme', label: 'THEME' },
];

const SITE_ORIGIN = import.meta.env.VITE_SITE_ORIGIN || window.location.origin.replace(':5173', ':5000');

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('profile');
    const [portfolio, setPortfolio] = useState(null);
    const [projects, setProjects] = useState([]);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const { logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadPortfolio();
    }, []);

    async function loadPortfolio() {
        setLoading(true);
        setLoadError('');
        try {
            const { data } = await api.get('/portfolio/me');
            setPortfolio(data.portfolio);
            setProjects(data.projects);
            setSkills(data.skills);
        } catch (err) {
            setLoadError('Could not load your portfolio. Please refresh the page.');
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        logout();
        navigate('/');
    }

    if (loading) {
        return <div style={styles.centeredMessage}>LOADING DASHBOARD...</div>;
    }

    if (loadError || !portfolio) {
        return <div style={styles.centeredMessage}>{loadError || 'Portfolio not found.'}</div>;
    }

    const publicUrl = `${SITE_ORIGIN}/${portfolio.username}`;

    return (
        <div style={styles.page}>
            <nav style={styles.topbar}>
                <span style={styles.logo}>PORTFOLIO.CMS</span>
                <div style={styles.topbarRight}>
                    <a href={publicUrl} target="_blank" rel="noopener noreferrer" style={styles.viewLiveLink}>
                        {portfolio.username} ↗
                    </a>
                    <button className="btn btn-ghost" onClick={handleLogout} style={{ fontSize: 12 }}>
                        LOG OUT
                    </button>
                </div>
            </nav>

            <div style={styles.layout}>
                <aside style={styles.sidebar}>
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                ...styles.tabButton,
                                ...(activeTab === tab.id ? styles.tabButtonActive : {}),
                            }}
                        >
                            {tab.label}
                        </button>
                    ))}
                </aside>

                <main style={styles.content}>
                    <h2 style={styles.contentTitle}>
                        {TABS.find((t) => t.id === activeTab)?.label}
                    </h2>

                    {activeTab === 'profile' && (
                        <ProfileTab portfolio={portfolio} onUpdate={setPortfolio} />
                    )}
                    {activeTab === 'projects' && (
                        <ProjectsTab
                            projects={projects}
                            onAdd={(p) => setProjects((prev) => [...prev, p])}
                            onDelete={(id) => setProjects((prev) => prev.filter((p) => p.id !== id))}
                        />
                    )}
                    {activeTab === 'skills' && (
                        <SkillsTab
                            skills={skills}
                            onAdd={(s) => setSkills((prev) => [...prev, s])}
                            onDelete={(id) => setSkills((prev) => prev.filter((s) => s.id !== id))}
                        />
                    )}
                    {activeTab === 'theme' && (
                        <ThemeTab portfolio={portfolio} onUpdate={setPortfolio} publicUrl={publicUrl} />
                    )}
                </main>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
    },
    centeredMessage: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-mono)',
        color: 'var(--text-dim)',
        textAlign: 'center',
        padding: 24,
    },
    topbar: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 28px',
        borderBottom: '1px solid var(--border-glow)',
    },
    logo: {
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        color: 'var(--cyan)',
        letterSpacing: '0.1em',
    },
    topbarRight: {
        display: 'flex',
        alignItems: 'center',
        gap: 18,
    },
    viewLiveLink: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12.5,
        color: 'var(--violet)',
        textDecoration: 'none',
    },
    layout: {
        display: 'flex',
        maxWidth: 980,
        margin: '0 auto',
        padding: '32px 20px',
        gap: 32,
    },
    sidebar: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        minWidth: 160,
        flexShrink: 0,
    },
    tabButton: {
        background: 'transparent',
        border: 'none',
        color: 'var(--text-dim)',
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        letterSpacing: '0.05em',
        textAlign: 'left',
        padding: '10px 14px',
        borderRadius: 4,
        borderLeft: '2px solid transparent',
    },
    tabButtonActive: {
        color: 'var(--cyan)',
        borderLeft: '2px solid var(--cyan)',
        background: 'var(--bg-panel)',
    },
    content: {
        flex: 1,
        minWidth: 0,
        background: 'var(--bg-panel)',
        border: '1px solid var(--border-glow)',
        borderRadius: 8,
        padding: 32,
    },
    contentTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: 24,
        margin: '0 0 24px',
        letterSpacing: '0.04em',
        color: 'var(--violet)',
    },
};
