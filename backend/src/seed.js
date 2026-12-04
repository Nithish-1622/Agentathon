const { db, initDb } = require('./database');
const { sampleUsers, sampleProblemStatements, sampleAnnouncements } = require('./data/seedData');
const { v4: uuidv4 } = require('uuid');

function seedDatabase() {
  initDb();

  // Ensure all sample users exist
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password, role, college, department, phone)
    VALUES (@id, @name, @email, @password, @role, @college, @department, @phone)
  `);
  for (const u of sampleUsers) {
    insertUser.run(u);
  }

  // Update existing team/submission foreign key references from old dummy IDs if needed
  try {
    db.prepare("UPDATE teams SET problem_statement_id = 'SIH26261' WHERE problem_statement_id LIKE 'VYUGAM-%'").run();
    db.prepare("UPDATE submissions SET problem_statement_id = 'SIH26261' WHERE problem_statement_id LIKE 'VYUGAM-%'").run();
  } catch (err) {
    // ignore
  }

  // Insert or Replace all official SIH 2026 problem statements (10 Software, 10 Hardware)
  console.log('Seeding official SIH 2026 problem statements...');
  const insertPS = db.prepare(`
    INSERT INTO problem_statements (id, title, category, domain_bucket, organization, description, desired_outcome, complexity, dataset_url, submissions_count, is_active)
    VALUES (@id, @title, @category, @domain_bucket, @organization, @description, @desired_outcome, @complexity, @dataset_url, 0, 1)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      domain_bucket = excluded.domain_bucket,
      organization = excluded.organization,
      description = excluded.description,
      desired_outcome = excluded.desired_outcome,
      complexity = excluded.complexity,
      dataset_url = excluded.dataset_url
  `);

  for (const ps of sampleProblemStatements) {
    insertPS.run(ps);
  }

  // Delete obsolete dummy problem statements if any remain
  try {
    db.prepare("DELETE FROM problem_statements WHERE id LIKE 'VYUGAM-%'").run();
  } catch (e) {
    // ignore
  }

  // Insert or Update announcements
  console.log('Seeding announcements...');
  const insertAnn = db.prepare(`
    INSERT INTO announcements (id, title, message, category, is_banner)
    VALUES (@id, @title, @message, @category, @is_banner)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      message = excluded.message,
      category = excluded.category,
      is_banner = excluded.is_banner
  `);

  for (const ann of sampleAnnouncements) {
    insertAnn.run(ann);
  }

  // Seed sample team and submission if empty
  const teamCount = db.prepare('SELECT COUNT(*) as count FROM teams').get().count;
  if (teamCount === 0) {
    console.log('Seeding sample team and submission...');
    const teamId = 'team-neural-knights-01';
    db.prepare(`
      INSERT INTO teams (id, name, leader_id, college, track, problem_statement_id, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(teamId, 'Neural Knights', 'user-student-01', 'Sri Eshwar College of Engineering', 'Software', 'SIH26261', 'submitted');

    // Add team members
    const insertMember = db.prepare(`
      INSERT INTO team_members (id, team_id, name, email, role_in_team, gender, college_id_no, year_of_study)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertMember.run(uuidv4(), teamId, 'Arjun Vikram', 'arjun@student.vyugam.edu', 'Leader & AI Dev', 'Male', 'VIT2023CS001', '3rd Year');
    insertMember.run(uuidv4(), teamId, 'Samyuktha R', 'samyuktha@student.vyugam.edu', 'Full Stack Engineer', 'Female', 'VIT2023CS042', '3rd Year');
    insertMember.run(uuidv4(), teamId, 'Kavya S', 'kavya@student.vyugam.edu', 'Data Scientist', 'Female', 'VIT2023DS012', '2nd Year');

    // Add submission
    const subId = 'sub-neural-01';
    db.prepare(`
      INSERT INTO submissions (id, team_id, problem_statement_id, idea_title, executive_summary, proposed_solution, tech_stack, ppt_url, github_url, demo_video_url, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      subId,
      teamId,
      'SIH26261',
      'AICTE Sentinel: Autonomous Regulatory Document & Infrastructure Verification Engine',
      'An end-to-end multi-modal AI pipeline utilizing OCR, spatial document consistency models, and automated authority verification APIs to validate AICTE institutional approvals in real time.',
      'Our solution features a FastAPI backend with paddleOCR, tamper-detection neural models, cross-institution anomaly graphs, and an interactive executive dashboard for AICTE Regulation Bureau officials.',
      'Python, PyTorch, React, Node.js, OCR, Docker, SQLite',
      'https://vyugam.edu/docs/neural_knights_ppt.pdf',
      'https://github.com/vyugam-ai/aicte-compliance-sentinel',
      'https://youtube.com/watch?v=demo_sih26261',
      'under_review'
    );

    // Update PS submissions_count
    db.prepare('UPDATE problem_statements SET submissions_count = submissions_count + 1 WHERE id = ?').run('SIH26261');

    // Add sample evaluation
    db.prepare(`
      INSERT INTO evaluations (id, submission_id, evaluator_id, innovation_score, technical_score, feasibility_score, ui_ux_score, presentation_score, total_score, comments, decision)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      uuidv4(),
      subId,
      'user-eval-01',
      18, 19, 17, 18, 19,
      91,
      'Exceptional architectural design and clear regulatory verification strategy. Highly viable for immediate AICTE institutional deployment.',
      'Shortlist'
    );
  }

  // Update submission count for SIH26261 if team has submitted
  db.prepare(`
    UPDATE problem_statements 
    SET submissions_count = (SELECT COUNT(*) FROM submissions WHERE submissions.problem_statement_id = problem_statements.id)
  `).run();

  console.log('Database seeding process complete.');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };
