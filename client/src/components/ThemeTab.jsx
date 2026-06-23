import { useState } from 'react';
import api from '../api/client';

const THEMES = [
    {
        id: 'terminal',
        name: 'TERMINAL',
        description: 'Dark cyberpunk command console. Cyan/violet glow, monospace, scanlines.',
        preview: { bg: '#06080f', accent: '#4ee8ff', accent2: '#b388ff', text: '#e6f7ff' },
    },
    {
        id: 'minimal',
        name: 'MINIMAL',
        description: 'Editorial and quiet. Warm white, serif display type, generous whitespace.',
        preview: { bg: '#fbfaf8', accent: '#8a5a3b', accent2: '#1a1a18', text: '#1a1a18' },
    },
    {
        id: 'brutalist',
        name: 'BRUTALIST',
        description: 'Raw and oversized. Thick black borders, acid yellow, stark contrast.',
        preview: { bg: '#f4f3ee', accent: '#ffe600', accent2: '#0d0d0d', text: '#0d0d0d' },
    },
];

export default function ThemeTab({ portfolio, onUpdate, publicUrl }) {
    const [selected, setSelected] = useState(portfolio.theme || 'terminal');
    const [saving, setSaving] = useState(false);

    async function handleSelect(themeId) {
        if (themeId === selected) return;
        setSelected(themeId);
        setSaving(true);
        try {
            const { data } = await api.put('/portfolio/me', { theme: themeId });
            onUpdate(data.portfolio);
        } catch {
            setSelected(portfolio.theme);
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            <p style={styles.intro}>
                Choose how your public page looks. Changes apply instantly — no need to save separately.
            </p>

            <div style={styles.grid}>
                {THEMES.map((theme) => (
                    <button
                        key={theme.id}
                        type="button"
                        onClick={() => handleSelect(theme.id)}
                        style={{
                            ...styles.card,
                            borderColor: selected === theme.id ? 'var(--cyan)' : 'var(--border-glow)',
                            boxShadow: selected === theme.id ? '0 0 20px rgba(78,232,255,0.2)' : 'none',
                        }}
                    >
                        <div style={{ ...styles.preview, background: theme.preview.bg }}>
                            <div style={{ ...styles.previewBar, background: theme.preview.accent2, opacity: 0.15 }} />
                            <div style={{ ...styles.previewName, color: theme.preview.text }}>Aa</div>
                            <div style={styles.previewDots}>
                                <span style={{ background: theme.preview.accent }} />
                                <span style={{ background: theme.preview.accent2 }} />
                            </div>
                        </div>
                        <div style={styles.cardBody}>
                            <div style={styles.cardTitleRow}>
                                <h4 style={styles.cardTitle}>{theme.name}</h4>
                                {selected === theme.id && <span style={styles.activeBadge}>ACTIVE</span>}
                            </div>
                            <p style={styles.cardDesc}>{theme.description}</p>
                        </div>
                    </button>
                ))}
            </div>

            {saving && <p style={styles.savingText}>Applying theme...</p>}

            <div style={styles.previewLinkRow}>
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
                    VIEW LIVE SITE →
                </a>
            </div>
        </div>
    );
}

const styles = {
    intro: {
        color: 'var(--text-dim)',
        fontSize: 14,
        marginBottom: 24,
        maxWidth: 560,
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 18,
    },
    card: {
        background: 'var(--bg-panel-raised)',
        border: '2px solid var(--border-glow)',
        borderRadius: 8,
        padding: 0,
        overflow: 'hidden',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        fontFamily: 'inherit',
        color: 'inherit',
    },
    preview: {
        height: 100,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 14,
    },
    previewName: {
        fontFamily: 'var(--font-display)',
        fontSize: 32,
    },
    previewDots: {
        position: 'absolute',
        bottom: 10,
        right: 12,
        display: 'flex',
        gap: 5,
    },
    cardBody: {
        padding: 16,
    },
    cardTitleRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    cardTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: 18,
        margin: 0,
        letterSpacing: '0.04em',
    },
    activeBadge: {
        fontFamily: 'var(--font-mono)',
        fontSize: 9.5,
        color: 'var(--cyan)',
        border: '1px solid var(--cyan)',
        padding: '2px 7px',
        borderRadius: 10,
        letterSpacing: '0.05em',
    },
    cardDesc: {
        fontSize: 12.5,
        color: 'var(--text-dim)',
        margin: 0,
        lineHeight: 1.5,
    },
    savingText: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        color: 'var(--text-dim)',
        marginTop: 16,
    },
    previewLinkRow: {
        marginTop: 32,
        paddingTop: 24,
        borderTop: '1px dashed var(--border-glow)',
    },
};
