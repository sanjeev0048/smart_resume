const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function run() {
    console.log("Starting DB update...");
    const db = await open({ filename: './database.sqlite', driver: sqlite3.Database });

    // Add a candidate who has all the required skills
    await db.run("INSERT INTO candidates (name, role, match, exp, location, status) VALUES ('Arjun Patel', 'Full Stack Developer', 99, '6 Yrs', 'Mumbai', 'Pending')");

    // Get last inserted id instead of last_insert_rowid() which isn't standard in all wrappers
    const res = await db.get("SELECT last_insert_rowid() as id");
    const newId = res.id;

    const skills = ['Java', 'React', 'Spring Boot', 'SQL', 'AWS'];
    for (let s of skills) {
        await db.run("INSERT OR IGNORE INTO skills (skill_name) VALUES (?)", s);
        const row = await db.get("SELECT id FROM skills WHERE skill_name = ?", s);
        await db.run("INSERT INTO candidate_skills (candidate_id, skill_id) VALUES (?, ?)", [newId, row.id]);
    }
    console.log("Added new candidate with Java, React, and Spring Boot.");

    const candidates = await db.all(`
        SELECT c.id, c.name, GROUP_CONCAT(s.skill_name) as skills
        FROM candidates c
        LEFT JOIN candidate_skills cs ON c.id=cs.candidate_id
        LEFT JOIN skills s ON s.id=cs.skill_id
        GROUP BY c.id
    `);

    const req = ['java', 'react', 'spring boot'];
    for (let c of candidates) {
        const sList = (c.skills || '').toLowerCase();
        // Check if all requested skills are present
        const hasAll = req.every(r => sList.includes(r));
        if (hasAll) {
            console.log("Selected:", c.name);
            await db.run("UPDATE candidates SET status = 'Shortlisted' WHERE id = ?", c.id);
        } else {
            console.log("Rejected:", c.name);
            await db.run("UPDATE candidates SET status = 'Rejected' WHERE id = ?", c.id);
        }
    }
    console.log('Update complete.');
}
run().catch(console.error);
