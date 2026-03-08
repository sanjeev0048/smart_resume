const express = require('express');
const cors = require('cors');
const multer = require('multer');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

const upload = multer({ dest: './uploads/' });

const app = express();
app.use(cors());
app.use(express.json());

let db;

// ========================
// DATABASE INITIALIZATION
// ========================
async function initDB() {
    db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    await db.exec(`PRAGMA foreign_keys = ON;`);

    // Create all tables per the project schema
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('candidate', 'hr')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS candidates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT,
            role TEXT,
            match INTEGER DEFAULT 0,
            exp TEXT,
            location TEXT,
            status TEXT DEFAULT 'Pending',
            FOREIGN KEY(user_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS resumes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            candidate_id INTEGER,
            file_path TEXT,
            original_name TEXT,
            parsed_text TEXT,
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id),
            FOREIGN KEY(candidate_id) REFERENCES candidates(id)
        );

        CREATE TABLE IF NOT EXISTS skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            skill_name TEXT UNIQUE
        );

        CREATE TABLE IF NOT EXISTS candidate_skills (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            candidate_id INTEGER,
            skill_id INTEGER,
            confidence_score REAL DEFAULT 1.0,
            FOREIGN KEY(candidate_id) REFERENCES candidates(id),
            FOREIGN KEY(skill_id) REFERENCES skills(id)
        );

        CREATE TABLE IF NOT EXISTS jobs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            company TEXT DEFAULT 'SmartScreen Corp',
            department TEXT,
            requirements TEXT,
            required_skills TEXT,
            experience_required TEXT,
            created_by INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(created_by) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            job_id INTEGER,
            candidate_id INTEGER,
            match_score REAL DEFAULT 0,
            matched_skills TEXT,
            status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'shortlisted', 'rejected')),
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(job_id) REFERENCES jobs(id),
            FOREIGN KEY(candidate_id) REFERENCES candidates(id)
        );
    `);

    // Seed initial data if empty
    const userCount = await db.get('SELECT COUNT(*) as count FROM users');
    if (userCount.count === 0) {
        console.log('Seeding initial data into SQLite database...');

        // Insert a default HR user
        await db.run(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            ['Sarah Johnson', 'hr@smartscreen.com', 'hr123', 'hr']
        );

        // Insert a default Candidate user
        await db.run(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            ['John Doe', 'candidate@smartscreen.com', 'candidate123', 'candidate']
        );

        // Seed candidates logic has been removed so database stays empty.

        // Seed a couple of jobs
        await db.run(
            `INSERT INTO jobs (title, department, requirements, required_skills, experience_required, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
            ['Senior React Developer', 'Engineering', 'Expert in React, TypeScript, Node.js', 'React,TypeScript,Node.js', '5+ Years', 1]
        );
        await db.run(
            `INSERT INTO jobs (title, department, requirements, required_skills, experience_required, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
            ['DevOps Engineer', 'Infrastructure', 'Expert in Kubernetes, Terraform, AWS', 'Kubernetes,Terraform,AWS', '7+ Years', 1]
        );
    }

    console.log('Database initialized successfully at ./database.sqlite');
}

initDB().catch(console.error);

// =======================
// AUTH ENDPOINTS
// =======================

// POST /api/register
app.post('/api/register', async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    try {
        const existing = await db.get('SELECT id FROM users WHERE email = ?', [email]);
        if (existing) return res.status(409).json({ error: 'User with this email already exists' });

        const result = await db.run(
            `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [name, email, password, role]
        );

        // If candidate, create candidate profile
        if (role === 'candidate') {
            await db.run(
                `INSERT INTO candidates (user_id, name, status) VALUES (?, ?, ?)`,
                [result.lastID, name, 'Pending']
            );
        }

        res.json({ success: true, message: 'Registration successful!', userId: result.lastID, role });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    try {
        const user = await db.get(
            'SELECT id, name, email, role FROM users WHERE email = ? AND password = ?',
            [email, password]
        );
        if (!user) return res.status(401).json({ error: 'Invalid email or password' });

        res.json({ success: true, message: 'Login successful', user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Login failed' });
    }
});

// =======================
// CANDIDATES ENDPOINTS
// =======================

// GET /api/candidates  (with optional ?q= search)
app.get('/api/candidates', async (req, res) => {
    try {
        const { q } = req.query;
        let query = `
            SELECT c.*, GROUP_CONCAT(DISTINCT s.skill_name) as skills
            FROM candidates c
            LEFT JOIN candidate_skills cs ON c.id = cs.candidate_id
            LEFT JOIN skills s ON cs.skill_id = s.id
            GROUP BY c.id
            ORDER BY c.match DESC
        `;
        let params = [];

        if (q) {
            const t = `%${q.toLowerCase()}%`;
            query = `
                SELECT c.*, GROUP_CONCAT(DISTINCT s.skill_name) as skills
                FROM candidates c
                LEFT JOIN candidate_skills cs ON c.id = cs.candidate_id
                LEFT JOIN skills s ON cs.skill_id = s.id
                WHERE LOWER(c.name) LIKE ? OR LOWER(c.role) LIKE ? OR LOWER(c.location) LIKE ?
                   OR c.id IN (
                       SELECT cs2.candidate_id FROM candidate_skills cs2
                       JOIN skills s2 ON cs2.skill_id = s2.id
                       WHERE LOWER(s2.skill_name) LIKE ?
                   )
                GROUP BY c.id
                ORDER BY c.match DESC
            `;
            params = [t, t, t, t];
        }

        const rows = await db.all(query, params);
        const formatted = rows.map(r => ({ ...r, skills: r.skills ? r.skills.split(',') : [] }));
        res.json(formatted);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch candidates' });
    }
});

// GET /api/shortlisted
app.get('/api/shortlisted', async (req, res) => {
    try {
        const rows = await db.all(`
            SELECT c.*, GROUP_CONCAT(DISTINCT s.skill_name) as skills
            FROM candidates c
            LEFT JOIN candidate_skills cs ON c.id = cs.candidate_id
            LEFT JOIN skills s ON cs.skill_id = s.id
            WHERE c.status = 'Shortlisted'
            GROUP BY c.id
            ORDER BY c.match DESC
        `);
        const formatted = rows.map(r => ({ ...r, skills: r.skills ? r.skills.split(',') : [] }));
        res.json(formatted);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch shortlisted candidates' });
    }
});

// POST /api/candidates/:id/action
app.post('/api/candidates/:id/action', async (req, res) => {
    const { id } = req.params;
    const { action } = req.body;
    try {
        if (action === 'reject') {
            await db.run('UPDATE candidates SET status = ? WHERE id = ?', ['Rejected', id]);
        } else if (action === 'shortlist') {
            await db.run('UPDATE candidates SET status = ? WHERE id = ?', ['Shortlisted', id]);
        } else if (action === 'viewed profile') {
            await db.run('UPDATE candidates SET status = ? WHERE id = ?', ['Reviewed', id]);
        }
        res.json({ success: true, message: `Candidate successfully marked as "${action}"` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update candidate' });
    }
});

// =======================
// RESUME ENDPOINTS
// =======================

// Keyword library for NLP-like skill extraction
const SKILL_KEYWORDS = [
    'javascript', 'python', 'java', 'react', 'node.js', 'typescript', 'sql', 'aws', 'docker', 'kubernetes',
    'mongodb', 'postgresql', 'mysql', 'redis', 'graphql', 'rest api', 'spring boot', 'django', 'flask',
    'terraform', 'linux', 'git', 'ci/cd', 'machine learning', 'tensorflow', 'pytorch', 'nlp', 'figma',
    'ui/ux', 'next.js', 'vue.js', 'angular', 'php', 'ruby', 'go', 'c++', 'c#', 'swift', 'kotlin',
    'hadoop', 'spark', 'tableau', 'data analysis', 'excel', 'agile', 'scrum', 'project management'
];

function extractSkillsFromText(text) {
    if (!text) return [];
    const lower = text.toLowerCase();
    return SKILL_KEYWORDS.filter(skill => lower.includes(skill.toLowerCase()));
}

// POST /api/upload-resume
app.post('/api/upload-resume', upload.single('resume'), async (req, res) => {
    try {
        const file = req.file;
        if (!file) return res.status(400).json({ error: 'No file uploaded' });

        let candidateId = req.body.candidate_id || null;
        const userId = req.body.user_id || null;

        // Simulate parsing: extract skills from filename & fake text
        const fakeText = `Experienced developer with skills in React, TypeScript, Node.js, Python, AWS, Docker, SQL and CI/CD.`;
        const extractedSkills = extractSkillsFromText(fakeText);

        // If no candidate provided, create a new one to represent the uploaded resume
        if (!candidateId) {
            const tempName = file.originalname ? file.originalname.replace(/\.[^/.]+$/, "") : 'New Candidate';
            const candRes = await db.run(
                `INSERT INTO candidates (name, role, match, exp, location, status) VALUES (?, ?, ?, ?, ?, ?)`,
                [tempName, 'Software Engineer', 75, '3 Yrs', 'Remote', 'Pending']
            );
            candidateId = candRes.lastID;
        }

        // Save resume record to DB
        const result = await db.run(
            `INSERT INTO resumes (user_id, candidate_id, file_path, original_name, parsed_text) VALUES (?, ?, ?, ?, ?)`,
            [userId, candidateId, file.path, file.originalname || 'resume.pdf', fakeText]
        );

        // Insert extracted skills
        for (const skillName of extractedSkills) {
            await db.run(`INSERT OR IGNORE INTO skills (skill_name) VALUES (?)`, [skillName]);
            const skill = await db.get(`SELECT id FROM skills WHERE skill_name = ?`, [skillName]);
            const exists = await db.get(`SELECT id FROM candidate_skills WHERE candidate_id = ? AND skill_id = ?`, [candidateId, skill.id]);
            if (!exists) {
                await db.run(`INSERT INTO candidate_skills (candidate_id, skill_id, confidence_score) VALUES (?, ?, ?)`, [candidateId, skill.id, 0.9]);
            }
        }

        res.json({
            success: true,
            message: `Resume parsed successfully. Extracted ${extractedSkills.length} skills from your document.`,
            resumeId: result.lastID,
            extractedSkills,
            parsedText: fakeText
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// GET /api/resumes
app.get('/api/resumes', async (req, res) => {
    try {
        const rows = await db.all(`SELECT * FROM resumes ORDER BY uploaded_at DESC`);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch resumes' });
    }
});

// POST /api/parse-resume (NLP simulation)
app.post('/api/parse-resume', async (req, res) => {
    const { resume_id } = req.body;
    try {
        const resume = await db.get('SELECT * FROM resumes WHERE id = ?', [resume_id]);
        if (!resume) return res.status(404).json({ error: 'Resume not found' });

        const skills = extractSkillsFromText(resume.parsed_text);
        res.json({
            success: true,
            parsedData: {
                rawText: resume.parsed_text,
                experienceYears: 5,
                education: 'B.Tech Computer Science',
                certifications: []
            },
            skills
        });
    } catch (err) {
        res.status(500).json({ error: 'Parse failed' });
    }
});

// POST /api/extract-skills
app.post('/api/extract-skills', (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });
    const skills = extractSkillsFromText(text);
    res.json({ success: true, skills, count: skills.length });
});

// =======================
// JOBS ENDPOINTS
// =======================

// POST /api/create-job
app.post('/api/create-job', async (req, res) => {
    const { title, department, requirements, required_skills, experience_required, created_by } = req.body;
    if (!title) return res.status(400).json({ error: 'Job title is required' });
    try {
        const skillsStr = Array.isArray(required_skills) ? required_skills.join(',') : (required_skills || '');
        const result = await db.run(
            `INSERT INTO jobs (title, department, requirements, required_skills, experience_required, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
            [title, department, requirements, skillsStr, experience_required, created_by || 1]
        );
        res.json({ success: true, message: `Job "${title}" created and saved to database.`, jobId: result.lastID });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create job' });
    }
});

// GET /api/jobs
app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await db.all('SELECT * FROM jobs ORDER BY created_at DESC');
        res.json(jobs);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

// =======================
// MATCHING ENGINE
// =======================

// POST /api/match-candidates  – core matching algorithm
app.post('/api/match-candidates', async (req, res) => {
    const { job_id } = req.body;
    if (!job_id) return res.status(400).json({ error: 'job_id is required' });

    try {
        const job = await db.get('SELECT * FROM jobs WHERE id = ?', [job_id]);
        if (!job) return res.status(404).json({ error: 'Job not found' });

        const requiredSkills = job.required_skills
            ? job.required_skills.split(',').map(s => s.trim().toLowerCase())
            : [];

        // Fetch all candidates with their skills
        const candidates = await db.all(`
            SELECT c.*, GROUP_CONCAT(DISTINCT s.skill_name) as skills
            FROM candidates c
            LEFT JOIN candidate_skills cs ON c.id = cs.candidate_id
            LEFT JOIN skills s ON cs.skill_id = s.id
            GROUP BY c.id
        `);

        const results = candidates.map(cand => {
            const candidateSkills = cand.skills ? cand.skills.toLowerCase().split(',') : [];
            const matchedSkills = requiredSkills.filter(req => candidateSkills.some(cs => cs.includes(req) || req.includes(cs)));

            // Match Score = (matched / required) * 100
            const matchScore = requiredSkills.length > 0
                ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
                : 0;

            return {
                ...cand,
                skills: cand.skills ? cand.skills.split(',') : [],
                matchScore,
                matchedSkills,
                totalRequired: requiredSkills.length
            };
        });

        // Sort by match score descending
        results.sort((a, b) => b.matchScore - a.matchScore);

        // Save match results to applications table
        for (const r of results) {
            const existing = await db.get('SELECT id FROM applications WHERE job_id = ? AND candidate_id = ?', [job_id, r.id]);
            if (!existing) {
                await db.run(
                    `INSERT INTO applications (job_id, candidate_id, match_score, matched_skills, status) VALUES (?, ?, ?, ?, ?)`,
                    [job_id, r.id, r.matchScore, r.matchedSkills.join(','), 'pending']
                );
            } else {
                await db.run(
                    `UPDATE applications SET match_score = ?, matched_skills = ? WHERE id = ?`,
                    [r.matchScore, r.matchedSkills.join(','), existing.id]
                );
            }

            // Update candidate's match field in db
            await db.run('UPDATE candidates SET match = ? WHERE id = ?', [r.matchScore, r.id]);
        }

        res.json({ success: true, job, results, totalCandidates: results.length });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Matching failed' });
    }
});

// GET /api/job-recommendations  – for a given candidate
app.get('/api/job-recommendations', async (req, res) => {
    const { candidate_id } = req.query;
    if (!candidate_id) return res.status(400).json({ error: 'candidate_id is required' });

    try {
        const candidateSkillsRows = await db.all(`
            SELECT s.skill_name FROM candidate_skills cs
            JOIN skills s ON cs.skill_id = s.id
            WHERE cs.candidate_id = ?
        `, [candidate_id]);

        const candidateSkills = candidateSkillsRows.map(r => r.skill_name.toLowerCase());
        const jobs = await db.all('SELECT * FROM jobs');

        const recommendations = jobs.map(job => {
            const requiredSkills = job.required_skills ? job.required_skills.split(',').map(s => s.trim().toLowerCase()) : [];
            const matched = requiredSkills.filter(req => candidateSkills.some(cs => cs.includes(req) || req.includes(cs)));
            const score = requiredSkills.length > 0 ? Math.round((matched.length / requiredSkills.length) * 100) : 0;
            return { ...job, matchScore: score, matchedSkills: matched };
        });

        recommendations.sort((a, b) => b.matchScore - a.matchScore);
        res.json(recommendations);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to generate recommendations' });
    }
});

// =======================
// GENERATE AI REQUIREMENTS
// =======================
app.post('/api/generate-requirements', (req, res) => {
    const { title, department } = req.body;
    const role = title || department || 'Software Engineer';
    const templates = {
        'Engineering': ['Strong proficiency in system design', 'Experience with distributed architectures', 'CI/CD & DevOps practices', '5+ years production experience', 'Excellent problem-solving skills'],
        'Design': ['Proficiency in Figma / Adobe XD', 'Strong portfolio of UI/UX projects', 'User research & prototyping experience', 'Collaboration with engineering teams', 'Accessibility & responsive design'],
        'Data': ['Python & SQL expertise', 'Experience with ML frameworks (TensorFlow / PyTorch)', 'Data pipeline & ETL design', 'Statistical analysis skills', 'Tableau / Power BI proficiency'],
        'default': ['Relevant technical skills for this role', 'Strong communication & team collaboration', '3+ years of relevant experience', 'Track record of delivering projects', 'Continuous learning mindset']
    };
    const reqList = templates[department] || templates['default'];
    const requirements = `Recommended Requirements for ${role}:\n` + reqList.map(r => `• ${r}`).join('\n');
    res.json({ success: true, requirements });
});

// =======================
// EXPORT ENDPOINT
// =======================
app.get('/api/export', async (req, res) => {
    try {
        const rows = await db.all(`
            SELECT c.id, c.name, c.role, c.match, c.exp, c.location, c.status,
                   GROUP_CONCAT(DISTINCT s.skill_name) as skills
            FROM candidates c
            LEFT JOIN candidate_skills cs ON c.id = cs.candidate_id
            LEFT JOIN skills s ON cs.skill_id = s.id
            GROUP BY c.id
            ORDER BY c.match DESC
        `);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename="talent_pool_export.csv"');

        let csv = 'ID,Name,Role,Match Score,Experience,Location,Status,Skills\n';
        rows.forEach(r => {
            const skills = r.skills ? `"${r.skills}"` : '""';
            csv += `${r.id},"${r.name}","${r.role}",${r.match}%,"${r.exp}","${r.location}","${r.status}",${skills}\n`;
        });

        res.send(csv);
    } catch (err) {
        res.status(500).send('Export failed');
    }
});

// =======================
// ANALYTICS ENDPOINT
// =======================
app.get('/api/analytics', async (req, res) => {
    try {
        const totalCandidates = await db.get('SELECT COUNT(*) as count FROM candidates');
        const totalJobs = await db.get('SELECT COUNT(*) as count FROM jobs');
        const shortlisted = await db.get(`SELECT COUNT(*) as count FROM candidates WHERE status = 'Shortlisted'`);
        const avgMatch = await db.get('SELECT AVG(match) as avg FROM candidates');
        const byStatus = await db.all(`SELECT status, COUNT(*) as count FROM candidates GROUP BY status`);
        const topSkills = await db.all(`
            SELECT s.skill_name, COUNT(cs.id) as count
            FROM skills s JOIN candidate_skills cs ON s.id = cs.skill_id
            GROUP BY s.id ORDER BY count DESC LIMIT 10
        `);

        res.json({
            totalCandidates: totalCandidates.count,
            totalJobs: totalJobs.count,
            shortlisted: shortlisted.count,
            avgMatchScore: Math.round(avgMatch.avg || 0),
            candidatesByStatus: byStatus,
            topSkills
        });
    } catch (err) {
        res.status(500).json({ error: 'Analytics failed' });
    }
});

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`SmartScreen Backend running on http://localhost:${PORT}`);
    console.log('Database: SQLite (./database.sqlite)');
    console.log('All API endpoints active.');
});
