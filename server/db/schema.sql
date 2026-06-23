-- Developer Portfolio CMS — Database Schema

CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolios (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    username        VARCHAR(50) UNIQUE NOT NULL,   -- used as /:username slug
    full_name       VARCHAR(150),
    title           VARCHAR(150),                  -- e.g. "Full-Stack Developer"
    bio             TEXT,
    avatar_url      VARCHAR(500),
    theme           VARCHAR(50) DEFAULT 'terminal', -- 'terminal' | 'minimal' | 'brutalist'
    github_url      VARCHAR(255),
    linkedin_url    VARCHAR(255),
    twitter_url     VARCHAR(255),
    website_url     VARCHAR(255),
    email_public    VARCHAR(255),
    is_published    BOOLEAN DEFAULT true,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id              SERIAL PRIMARY KEY,
    portfolio_id    INTEGER NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    title           VARCHAR(150) NOT NULL,
    description     TEXT,
    tech_stack      VARCHAR(255),       -- comma-separated, e.g. "React, Node.js, PostgreSQL"
    project_url     VARCHAR(500),
    github_url      VARCHAR(500),
    image_url       VARCHAR(500),
    sort_order      INTEGER DEFAULT 0,
    created_at      TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
    id              SERIAL PRIMARY KEY,
    portfolio_id    INTEGER NOT NULL REFERENCES portfolios(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    category        VARCHAR(50),        -- e.g. "Languages", "Frameworks", "Tools"
    sort_order      INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_portfolios_username ON portfolios(username);
CREATE INDEX IF NOT EXISTS idx_projects_portfolio_id ON projects(portfolio_id);
CREATE INDEX IF NOT EXISTS idx_skills_portfolio_id ON skills(portfolio_id);
