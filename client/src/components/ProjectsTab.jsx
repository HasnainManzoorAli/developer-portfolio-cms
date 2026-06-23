import { useState } from 'react';
import api from '../api/client';

const emptyForm = {
    title: '',
    description: '',
    tech_stack: '',
    project_url: '',
    github_url: '',
    image_url: '',
};

export default function ProjectsTab({ projects, onAdd, onDelete }) {
    const [form, setForm] = useState(emptyForm);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    function handleChange(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const { data } = await api.post('/portfolio/projects', form);
            onAdd(data.project);
            setForm(emptyForm);
            setShowForm(false);
        } catch (err) {
            setError(err.response?.data?.error || 'Could not add project');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id) {
        if (!confirm('Delete this project? This cannot be undone.')) return;
        try {
            await api.delete(`/portfolio/projects/${id}`);
            onDelete(id);
        } catch (err) {
            alert(err.response?.data?.error || 'Could not delete project');
        }
    }

    return (
        <div>
            {projects.length === 0 && !showForm && (
                <p style={styles.empty}>No projects yet. Add your first one below.</p>
            )}

            <div style={styles.list}>
                {projects.map((project) => (
                    <div key={project.id} style={styles.projectCard}>
                        <div>
                            <h4 style={styles.projectTitle}>{project.title}</h4>
                            <p style={styles.projectDesc}>{project.description}</p>
                            {project.tech_stack && <p style={styles.projectTech}>{project.tech_stack}</p>}
                        </div>
                        <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(project.id)}
                            style={{ fontSize: 11, padding: '6px 12px', flexShrink: 0 }}
                        >
                            DELETE
                        </button>
                    </div>
                ))}
            </div>

            {!showForm ? (
                <button type="button" className="btn btn-primary" onClick={() => setShowForm(true)}>
                    + ADD PROJECT
                </button>
            ) : (
                <form onSubmit={handleSubmit} style={styles.formCard}>
                    {error && <div className="error-banner">{error}</div>}

                    <div className="field">
                        <label>PROJECT TITLE</label>
                        <input
                            value={form.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            placeholder="Threshold — AI Interview Prep Platform"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="field">
                        <label>DESCRIPTION</label>
                        <textarea
                            value={form.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder="What it does, what problem it solves, what makes it interesting."
                            rows={3}
                        />
                    </div>
                    <div className="field">
                        <label>TECH STACK (comma-separated)</label>
                        <input
                            value={form.tech_stack}
                            onChange={(e) => handleChange('tech_stack', e.target.value)}
                            placeholder="React, Node.js, PostgreSQL, Groq API"
                        />
                    </div>
                    <div className="field">
                        <label>LIVE PROJECT URL</label>
                        <input
                            value={form.project_url}
                            onChange={(e) => handleChange('project_url', e.target.value)}
                            placeholder="https://..."
                        />
                    </div>
                    <div className="field">
                        <label>GITHUB URL</label>
                        <input
                            value={form.github_url}
                            onChange={(e) => handleChange('github_url', e.target.value)}
                            placeholder="https://github.com/yourname/project"
                        />
                    </div>
                    <div className="field">
                        <label>IMAGE URL (optional)</label>
                        <input
                            value={form.image_url}
                            onChange={(e) => handleChange('image_url', e.target.value)}
                            placeholder="https://..."
                        />
                    </div>

                    <div style={{ display: 'flex', gap: 12 }}>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'ADDING...' : 'ADD PROJECT'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => { setShowForm(false); setForm(emptyForm); setError(''); }}
                        >
                            CANCEL
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}

const styles = {
    empty: {
        color: 'var(--text-dim)',
        fontSize: 14,
        marginBottom: 20,
    },
    list: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        marginBottom: 20,
    },
    projectCard: {
        background: 'var(--bg-panel-raised)',
        border: '1px solid var(--border-glow)',
        borderRadius: 6,
        padding: 18,
        display: 'flex',
        justifyContent: 'space-between',
        gap: 16,
        alignItems: 'flex-start',
    },
    projectTitle: {
        fontFamily: 'var(--font-display)',
        fontSize: 18,
        margin: '0 0 6px',
        letterSpacing: '0.01em',
    },
    projectDesc: {
        color: 'var(--text-dim)',
        fontSize: 13.5,
        margin: '0 0 6px',
        maxWidth: 480,
    },
    projectTech: {
        color: 'var(--cyan-dim)',
        fontFamily: 'var(--font-mono)',
        fontSize: 11.5,
        margin: 0,
    },
    formCard: {
        background: 'var(--bg-panel-raised)',
        border: '1px solid var(--border-glow)',
        borderRadius: 6,
        padding: 24,
        marginTop: 8,
    },
};
