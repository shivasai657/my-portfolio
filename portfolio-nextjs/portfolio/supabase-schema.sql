-- =============================================
-- PORTFOLIO DATABASE SCHEMA
-- Run this in Supabase SQL Editor
-- =============================================

-- Profile table (single row)
CREATE TABLE profile (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Siva Sai Pavan',
  title TEXT NOT NULL DEFAULT 'NetSuite Technical Consultant',
  description TEXT NOT NULL DEFAULT '2+ years specializing in NetSuite implementation, SuiteScript customization, and system integrations for Manufacturing & Healthcare industries.',
  phone TEXT DEFAULT '+91 9550418349',
  email TEXT DEFAULT 'sai.pavan19@ifheindia.org',
  linkedin TEXT DEFAULT 'https://www.linkedin.com/in/sai-pavan-2a5953225',
  years_exp INTEGER DEFAULT 2,
  clients INTEGER DEFAULT 2,
  technologies INTEGER DEFAULT 10,
  integrations INTEGER DEFAULT 5,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skills table
CREATE TABLE skills (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  icon TEXT DEFAULT '⚡',
  items TEXT[] NOT NULL DEFAULT '{}',
  level INTEGER DEFAULT 80 CHECK (level >= 0 AND level <= 100),
  color TEXT DEFAULT 'cyan',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experience table
CREATE TABLE experience (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  location TEXT DEFAULT '',
  period TEXT NOT NULL,
  clients JSONB DEFAULT '[]',
  responsibilities TEXT[] DEFAULT '{}',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects / Capabilities table
CREATE TABLE projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tech_stack TEXT[] DEFAULT '{}',
  color TEXT DEFAULT 'cyan',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- SEED DATA
-- =============================================

INSERT INTO profile (name, title, description, phone, email, linkedin, years_exp, clients, technologies, integrations)
VALUES (
  'Siva Sai Pavan',
  'NetSuite Technical Consultant',
  '2+ years specializing in NetSuite implementation, SuiteScript customization, and system integrations for Manufacturing & Healthcare industries.',
  '+91 9550418349',
  'sai.pavan19@ifheindia.org',
  'https://www.linkedin.com/in/sai-pavan-2a5953225',
  2, 2, 10, 5
);

INSERT INTO skills (category, icon, items, level, color, order_index) VALUES
('NetSuite Core', '🔷', ARRAY['SuiteScript 2.x','SuiteScript 1.0','SuiteFlow','Suitelets','Map/Reduce','Workflows','Saved Searches','KPIs'], 92, 'cyan', 1),
('Integrations', '🔌', ARRAY['REST API','SOAP API','SFTP (N/sftp)','SSH Keys','CSV/XML','Third-party Systems'], 85, 'purple', 2),
('Languages', '💻', ARRAY['JavaScript','TypeScript','Python','HTML','CSS','MySQL','FreeMarker'], 88, 'orange', 3),
('Frameworks', '⚡', ARRAY['Angular','Node.js','React.js','Next.js','Adv. PDF/HTML'], 75, 'green', 4);

INSERT INTO experience (company, role, location, period, clients, responsibilities, order_index) VALUES
('Incalus', 'NetSuite Technical Consultant', 'Mumbai, India', '2023 — Present',
  '[{"name":"Quanex","industry":"Manufacturing","color":"orange"},{"name":"Carus","industry":"Healthcare","color":"green"}]'::jsonb,
  ARRAY[
    'Developed solutions using SuiteScript 1.0 and 2.x across both industry verticals',
    'Built Suitelets for custom UI forms and streamlined business process workflows',
    'Designed Map/Reduce scripts for high-volume data processing pipelines',
    'Integrated NetSuite with third-party systems via REST and SOAP APIs',
    'Developed SFTP integrations using N/sftp module with SSH key authentication',
    'Designed Advanced PDF/HTML Templates — Invoices, Sales Orders, POs, Packing Slips',
    'Created KPIs, Saved Searches, and Dashboards for actionable business insights',
    'Automated inbound/outbound file transfers between NetSuite and external systems'
  ],
  1
);

INSERT INTO projects (title, description, tech_stack, color, order_index) VALUES
('ERP Automation', 'Automating approval flows, business workflows, and record customization using SuiteFlow and SuiteScript at enterprise scale.', ARRAY['SuiteScript 2.x','SuiteFlow','Map/Reduce'], 'cyan', 1),
('System Integrations', 'Connecting NetSuite with external platforms via REST/SOAP APIs and SFTP for automated, bidirectional data flows.', ARRAY['REST API','SOAP API','N/sftp'], 'purple', 2),
('Document Design', 'Branded, dynamic PDF/HTML templates with conditional rendering, corporate branding, logos, and barcodes.', ARRAY['HTML/CSS','FreeMarker','Advanced PDF'], 'orange', 3),
('Business Intelligence', 'KPIs, Saved Searches, and Dashboards that turn raw NetSuite data into actionable business insights.', ARRAY['KPIs','Saved Searches','Dashboards'], 'green', 4),
('Custom UI (Suitelets)', 'Tailored UI portals and forms extending NetSuite''s interface — user-friendly experiences within the ERP ecosystem.', ARRAY['Suitelets','SuiteScript','JavaScript'], 'cyan', 5),
('Data Processing', 'Map/Reduce pipelines for large-scale CSV/XML ingestion and transformation from SFTP servers reliably.', ARRAY['Map/Reduce','CSV/XML','Scheduled Scripts'], 'purple', 6);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- Allow public read, restrict writes to authenticated users
-- =============================================

ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Public can read everything
CREATE POLICY "Public read profile" ON profile FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Public read experience" ON experience FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (true);

-- Only authenticated users can write
CREATE POLICY "Auth write profile" ON profile FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write skills" ON skills FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write experience" ON experience FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Auth write projects" ON projects FOR ALL USING (auth.role() = 'authenticated');
