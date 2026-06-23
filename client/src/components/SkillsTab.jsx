import { useState } from 'react';
import api from '../api/client';

export default function SkillsTab({ skills, onAdd, onDelete }) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('Languages');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const grouped = skills.reduce((acc, skill) => {
        const cat = skill.category || 'General';
        if (!acc[cat]) acc[cat] = [];
        acc[cat].push(skill);
        return acc;
    }, {});

    async function handleSubmit(e) {
        e.preventDefault();
        if (!name.trim()) return;
        setError('');
        setSaving(true);
        try {
            const { data } = await api.post('/portfolio/skills', { name: name.trim(), category });
            onAdd(data.skill);
            setName('');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not add skill');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id) {
        try {
            await api.delete(`/portfolio/skills/${id}`);
            onDelete(id);
        } catch (err) {
            alert(err.response?.data?.error || 'Could not delete skill');
        }
    }

    return (
        <div>
            <form onSubmit={handleSubmit} style={styles.addRow}>
                {error && <div className="error-banner" style={{ width: '100%' }}>{error}</div>}
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. React, Python, Docker"
                    style={styles.nameInput}
                />
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.categorySelect}>
                    <option>Languages</option>
                    <option>Frameworks</option>
                    <option>Databases</option>
                    <option>Tools</option>
                    <option>General</option>
                </select>
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flexShrink: 0 }}>
                    + ADD
                </button>
            </form>

            {skills.length === 0 ? (
                <p style={styles.empty}>No skills added yet.</p>
            ) : (
                <div style={styles.groups}>
                    {Object.entries(grouped).map(([cat, items]) => (
                        <div key={cat} style={styles.group}>
                            <div style={styles.categoryLabel}>{cat}</div>
                            <div style={styles.tags}>
                                {items.map((skill) => (
                                    <span key={skill.id} style={styles.tag}>
                                        {skill.name}
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(skill.id)}
                                            style={styles.tagDelete}
                                            aria-label={`Remove ${skill.name}`}
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    addRow: {
        display: 'flex',
        gap: 10,
        marginBottom: 28,
        flexWrap: 'wrap',
    },
    nameInput: {
        flex: 1,
        minWidth: 160,
        background: 'var(--bg-input)',
        border: '1px solid var(--border-glow)',
        color: 'var(--text-primary)',
        padding: '11px 14px',
        borderRadius: 4,
        fontSize: 15,
        outline: 'none',
    },
    categorySelect: {
        background: 'var(--bg-input)',
        border: '1px solid var(--border-glow)',
        color: 'var(--text-primary)',
        padding: '11px 14px',
        borderRadius: 4,
        fontSize: 14,
        outline: 'none',
    },
    empty: {
        color: 'var(--text-dim)',
        fontSize: 14,
    },
    groups: {
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
    },
    group: {},
    categoryLabel: {
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
        color: 'var(--violet)',
        letterSpacing: '0.05em',
        marginBottom: 10,
        textTransform: 'uppercase',
    },
    tags: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
    },
    tag: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: 'var(--bg-panel-raised)',
        border: '1px solid var(--cyan-dim)',
        color: 'var(--text-primary)',
        fontSize: 13,
        padding: '6px 6px 6px 12px',
        borderRadius: 14,
    },
    tagDelete: {
        background: 'none',
        border: 'none',
        color: 'var(--text-dim)',
        fontSize: 16,
        cursor: 'pointer',
        padding: '0 6px',
        lineHeight: 1,
    },
};
