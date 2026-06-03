import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "samharoh.db");

let _db = null;

export function getDb() {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  initSchema(_db);
  seedData(_db);
  return _db;
}

function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      subject TEXT DEFAULT '',
      due TEXT DEFAULT '',
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'pending',
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'Seminar',
      date TEXT DEFAULT '',
      time TEXT DEFAULT '',
      venue TEXT DEFAULT '',
      organizer TEXT DEFAULT '',
      registration_link TEXT DEFAULT NULL,
      created_by INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(event_id, user_id),
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS opportunities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      type TEXT DEFAULT 'Internship',
      location TEXT DEFAULT '',
      stipend TEXT DEFAULT '',
      duration TEXT DEFAULT '',
      deadline TEXT DEFAULT '',
      skills TEXT DEFAULT '[]',
      description TEXT DEFAULT '',
      logo TEXT DEFAULT '',
      color TEXT DEFAULT '#6366f1',
      posted_by INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (posted_by) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS opportunity_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      opportunity_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      UNIQUE(opportunity_id, user_id),
      FOREIGN KEY (opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      professor TEXT DEFAULT '',
      room TEXT DEFAULT '',
      day_of_week TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      color TEXT DEFAULT 'chip-indigo',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mood_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      mood INTEGER NOT NULL,
      note TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS seed_done (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      done INTEGER DEFAULT 0
    );
  `);
}

function seedData(db) {
  const seeded = db.prepare("SELECT done FROM seed_done WHERE id = 1").get();
  if (seeded?.done) return;

  // Insert seed flag
  db.prepare("INSERT OR REPLACE INTO seed_done (id, done) VALUES (1, 1)").run();

  // Demo user (password: demo123)
  // bcrypt hash for "demo123" — pre-computed so we don't need bcrypt at init time
  const demoHash = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhmW";
  const demoUserId = db.prepare(
    "INSERT OR IGNORE INTO users (name, email, password) VALUES (?, ?, ?)"
  ).run("Demo Student", "demo@samharoh.com", demoHash).lastInsertRowid;

  if (!demoUserId) return; // already seeded

  // Seed tasks
  const insertTask = db.prepare(
    "INSERT INTO tasks (user_id, title, subject, due, priority, status, description) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  [
    [demoUserId, "DSA Assignment 3", "Data Structures", "2026-06-10", "high", "pending", "Implement AVL tree with rotations"],
    [demoUserId, "Web Dev Project Proposal", "Web Development", "2026-06-15", "medium", "pending", "Write a 2-page project proposal"],
    [demoUserId, "Math Problem Set 7", "Linear Algebra", "2026-06-12", "low", "pending", "Solve problems 1-15 from Chapter 7"],
    [demoUserId, "OS Lab Report", "OS Concepts", "2026-06-08", "high", "pending", "Write report for memory management lab"],
    [demoUserId, "Algorithm Analysis", "Algorithms", "2026-06-05", "medium", "completed", "Analyze time complexity of sorting algorithms"],
    [demoUserId, "Research Paper Summary", "Web Development", "2026-06-06", "low", "completed", "Summarize recent paper on React performance"],
  ].forEach(args => insertTask.run(...args));

  // Seed events
  const insertEvent = db.prepare(
    "INSERT INTO events (title, description, category, date, time, venue, organizer, registration_link, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  [
    ["AI & ML Trends Seminar", "Deep dive into the latest developments in artificial intelligence and machine learning with industry experts.", "Seminar", "2026-06-15", "3:00 PM", "Auditorium A", "CS Department", "#", demoUserId],
    ["Annual Sports Day", "Annual inter-department sports competition featuring cricket, football, badminton, and athletics.", "Sports", "2026-06-20", "9:00 AM", "University Sports Ground", "Student Union", "#", demoUserId],
    ["Resume Writing Workshop", "Learn to craft a winning resume with tips from experienced HR professionals and successful alumni.", "Workshop", "2026-06-18", "11:00 AM", "CS Lab 2", "Career Cell", "#", demoUserId],
    ["Cultural Night 2026", "An evening of music, dance, drama, and art celebrating the rich cultural diversity of our campus.", "Cultural", "2026-06-25", "6:00 PM", "Open Air Theatre", "Cultural Club", "#", demoUserId],
    ["Hackathon: BuildIt 2026", "36-hour hackathon to build innovative solutions for real-world problems. Prizes worth ₹2L.", "Technical", "2026-06-28", "10:00 AM", "Innovation Hub", "Tech Society", "#", demoUserId],
    ["End Semester Academic Review", "Department-wise review of semester results and academic performance discussions with faculty.", "Academic", "2026-07-02", "2:00 PM", "Conference Hall", "Academic Office", null, demoUserId],
  ].forEach(args => insertEvent.run(...args));

  // Seed opportunities
  const insertOpp = db.prepare(
    "INSERT INTO opportunities (title, company, type, location, stipend, duration, deadline, skills, description, logo, color, posted_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  [
    ["Frontend Intern", "TechNova Labs", "Internship", "Remote", "₹20,000/mo", "3 months", "June 30, 2026", '["React","JavaScript","CSS"]', "Work on building production-grade frontend features.", "TN", "#6366f1", demoUserId],
    ["Data Science Intern", "Analytics Co.", "Internship", "Bangalore", "₹25,000/mo", "6 months", "July 5, 2026", '["Python","ML","Pandas"]', "Analyze large datasets and build predictive models.", "AC", "#10b981", demoUserId],
    ["Campus Placement – SDE", "InfraCloud", "Placement", "Hyderabad", "₹8 LPA", "Full-time", "July 15, 2026", '["Java","DSA","System Design"]', "Software Development Engineer role for fresh graduates.", "IC", "#f59e0b", demoUserId],
    ["ML Research Assistant", "IIT Research Lab", "Research", "On-campus", "₹15,000/mo", "4 months", "June 25, 2026", '["PyTorch","NLP","Python"]', "Assist professors in cutting-edge ML research on NLP.", "RL", "#8b5cf6", demoUserId],
    ["Part-time Tutor", "EduBridge", "Part-time", "Remote", "₹500/hr", "Ongoing", "Open", '["Teaching","Math","Physics"]', "Help school students with their studies on weekends.", "EB", "#06b6d4", demoUserId],
    ["UI/UX Design Intern", "PixelCraft", "Internship", "Mumbai (Hybrid)", "₹18,000/mo", "3 months", "July 10, 2026", '["Figma","Prototyping","Research"]', "Design user experiences for a growing SaaS product used by 50,000+ users.", "PC", "#ec4899", demoUserId],
  ].forEach(args => insertOpp.run(...args));

  // Seed schedule
  const insertSched = db.prepare(
    "INSERT INTO schedule (user_id, subject, professor, room, day_of_week, start_time, end_time, color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
  );
  [
    [demoUserId, "Data Structures", "Dr. Smith", "CS-101", "Monday", "09:00", "10:30", "chip-indigo"],
    [demoUserId, "Linear Algebra", "Prof. Gupta", "M-204", "Monday", "11:00", "12:00", "chip-emerald"],
    [demoUserId, "Web Development", "Dr. Lee", "CS-302", "Tuesday", "10:00", "12:00", "chip-amber"],
    [demoUserId, "OS Concepts", "Dr. Patel", "CS-108", "Wednesday", "14:00", "15:30", "chip-purple"],
    [demoUserId, "Data Structures", "Dr. Smith", "CS-101", "Wednesday", "09:00", "10:30", "chip-indigo"],
    [demoUserId, "Algorithms", "Prof. Singh", "CS-205", "Thursday", "11:00", "12:30", "chip-blue"],
    [demoUserId, "Web Development", "Dr. Lee", "CS-302", "Thursday", "15:00", "16:00", "chip-amber"],
    [demoUserId, "Linear Algebra", "Prof. Gupta", "M-204", "Friday", "10:00", "11:00", "chip-emerald"],
    [demoUserId, "Algorithms", "Prof. Singh", "CS-205", "Friday", "14:00", "15:30", "chip-blue"],
  ].forEach(args => insertSched.run(...args));
}
