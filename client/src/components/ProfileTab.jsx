import { useState } from 'react';
import api from '../api/client';

export default function ProfileTab({ portfolio, onUpdate }) {
    const [form, setForm] = useState({
        full_name: portfolio.full_name || '',
        title: portfolio.title || '',
        bio: portfolio.bio || '',
        avatar_url: portfolio.avatar_url || '',
        github_url: portfolio.github_url || '',
        linkedin_url: portfolio.linkedin_url || '',
        twitter_url: portfolio.twitter_url || '',
        website_url: portfolio.website_url || '',
        email_public: portfolio.email_public || '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    function handleChange(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }));
        setSaved(false);
    }

    async function handleSave(e) {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const { data } = await api.put('/portfolio/me', form);
            onUpdate(data.portfolio);
            setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch (err) {
            setError(err.response?.data?.error || 'Could not save changes');
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSave}>
            {error && <div className="error-banner">{error}</div>}
            {saved && <div className="success-banner">Saved ✓</div>}

            <div className="field">
                <label>FULL NAME</label>
                <input
                    value={form.full_name}
                    onChange={(e) => handleChange('full_name', e.target.value)}
                    placeholder="Hasnain Manzoor Ali"
                />
            </div>

            <div className="field">
                <label>TITLE / ROLE</label>
                <input
                    value={form.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Full-Stack Developer"
                />
            </div>

            <div className="field">
                <label>BIO</label>
                <textarea
                    value={form.bio}
                    onChange={(e) => handleChange('bio', e.target.value)}
                    placeholder="A few sentences about you, what you build, and what you're looking for."
                    rows={4}
                />
            </div>

            <div className="field">
                <label>AVATAR URL</label>
                <input
                    value={form.avatar_url}
                    onChange={(e) => handleChange('avatar_url', e.target.value)}
                    placeholder="https://..."
                />
            </div>

            <div style={styles.divider}>SOCIAL LINKS</div>

            <div className="field">
                <label>GITHUB</label>
                <input
                    value={form.github_url}
                    onChange={(e) => handleChange('github_url', e.target.value)}
                    placeholder="https://github.com/yourname"
                />
            </div>
            <div className="field">
                <label>LINKEDIN</label>
                <input
                    value={form.linkedin_url}
                    onChange={(e) => handleChange('linkedin_url', e.target.value)}
                    placeholder="https://linkedin.com/in/yourname"
                />
            </div>
            <div className="field">
                <label>TWITTER / X</label>
                <input
                    value={form.twitter_url}
                    onChange={(e) => handleChange('twitter_url', e.target.value)}
                    placeholder="https://x.com/yourname"
                />
            </div>
            <div className="field">
                <label>WEBSITE</label>
                <input
                    value={form.website_url}
                    onChange={(e) => handleChange('website_url', e.target.value)}
                    placeholder="https://yoursite.com"
                />
            </div>
            <div className="field">
                <label>PUBLIC EMAIL</label>
                <input
                    type="email"
                    value={form.email_public}
                    onChange={(e) => handleChange('email_public', e.target.value)}
                    placeholder="you@example.com"
                />
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'SAVING...' : 'SAVE CHANGES'}
            </button>
        </form>
    );
}

const styles = {
    divider: {
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        letterSpacing: '0.15em',
        color: 'var(--violet)',
        margin: '28px 0 16px',
        paddingBottom: 10,
        borderBottom: '1px solid var(--border-glow)',
    },
};
