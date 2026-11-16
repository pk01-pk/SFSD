const bcrypt = require('bcryptjs');
const { get, run, all } = require('./database');

const ADMIN_PW   = process.env.SEED_ADMIN_PASSWORD   || 'Admin@1234';
const STUDENT_PW = process.env.SEED_STUDENT_PASSWORD || 'Student@123';
const DONOR_PW   = process.env.SEED_DONOR_PASSWORD   || 'Donor@123';

async function seedDatabase() {
  const existing = await get('SELECT COUNT(*) AS count FROM users');
  if (existing && existing.count > 0) {
    console.log('[SEED] Database already seeded. Skipping.');
    return;
  }

  console.log('[SEED] Seeding database with demo data...');
  const hash = (pw) => bcrypt.hash(pw, 12);
    if (process.env.SEED_DEMO_DATA === 'false') {
    await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      ['admin@sfsd.co.ke', await hash(ADMIN_PW), 'admin']);
    const liveCategories = [
      ['Tuition Fees',      'Main academic year tuition and registration fees'],
      ['Accommodation',     'On-campus hostel and housing fees'],
      ['Meals & Upkeep',    'Dining and daily living expenses'],
      ['Books & Materials', 'Textbooks, stationery, and lab materials'],
      ['Medical Cover',     'Student medical insurance and health fees'],
      ['Technology',        'Laptop, software, and internet access support'],
    ];
    for (const [name, description] of liveCategories) {
      await run('INSERT INTO fee_categories (name, description) VALUES (?, ?)', [name, description]);
    }
    console.log('[SEED] Live mode: admin account and fee categories only.');
    return;
  }

  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['admin@sfsd.co.ke', await hash(ADMIN_PW), 'admin']);
  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['student1@sfsd.co.ke', await hash(STUDENT_PW), 'student']);
  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['student2@sfsd.co.ke', await hash(STUDENT_PW), 'student']);
  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['student3@sfsd.co.ke', await hash(STUDENT_PW), 'student']);
  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['donor1@sfsd.co.ke', await hash(DONOR_PW), 'donor']);
  await run('INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
    ['donor2@sfsd.co.ke', await hash(DONOR_PW), 'donor']);
  const admin = await get("SELECT id FROM users WHERE email = 'admin@sfsd.co.ke'");
  const uS1   = await get("SELECT id FROM users WHERE email = 'student1@sfsd.co.ke'");
  const uS2   = await get("SELECT id FROM users WHERE email = 'student2@sfsd.co.ke'");
  const uS3   = await get("SELECT id FROM users WHERE email = 'student3@sfsd.co.ke'");
  const uD1   = await get("SELECT id FROM users WHERE email = 'donor1@sfsd.co.ke'");
  const uD2   = await get("SELECT id FROM users WHERE email = 'donor2@sfsd.co.ke'");

  await run(
    `INSERT INTO students
      (user_id, student_number, first_name, last_name, phone,
       institution, faculty, course, year_of_study, gpa, enrollment_status, nationality)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uS1.id, 'STU-2024-001', 'Amina', 'Oduya', '+254712345678',
     'University of Nairobi', 'Science & Technology', 'Computer Science', 3, 3.70, 'active', 'Kenyan']
  );
  await run(
    `INSERT INTO students
      (user_id, student_number, first_name, last_name, phone,
       institution, faculty, course, year_of_study, gpa, enrollment_status, nationality)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uS2.id, 'STU-2024-002', 'Brian', 'Kamau', '+254723456789',
     'Kenyatta University', 'Business', 'Accounting', 2, 3.20, 'active', 'Kenyan']
  );
  await run(
    `INSERT INTO students
      (user_id, student_number, first_name, last_name, phone,
       institution, faculty, course, year_of_study, gpa, enrollment_status, disability_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uS3.id, 'STU-2024-003', 'Fatuma', 'Hassan', '+254734567890',
     'Moi University', 'Education', 'Mathematics Education', 4, 3.50, 'active', 1]
  );

  await run(
    `INSERT INTO donors
      (user_id, first_name, last_name, phone, organization, organization_type, total_donated)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uD1.id, 'Peter', 'Njoroge', '+254745678901', 'Njoroge Foundation', 'corporate', 150000.00]
  );
  await run(
    `INSERT INTO donors (user_id, first_name, last_name, phone, organization_type)
     VALUES (?, ?, ?, ?, ?)`,
    [uD2.id, 'Grace', 'Wanjiru', '+254756789012', 'individual']
  );

  const categories = [
    ['Tuition Fees',      'Main academic year tuition and registration fees'],
    ['Accommodation',     'On-campus hostel and housing fees'],
    ['Meals & Upkeep',    'Dining and daily living expenses'],
    ['Books & Materials', 'Textbooks, stationery, and lab materials'],
    ['Medical Cover',     'Student medical insurance and health fees'],
    ['Technology',        'Laptop, software, and internet access support'],
  ];
  for (const [name, description] of categories) {
    await run('INSERT INTO fee_categories (name, description) VALUES (?, ?)', [name, description]);
  }

  const catTuition = await get("SELECT id FROM fee_categories WHERE name = 'Tuition Fees'");
  const catMeals   = await get("SELECT id FROM fee_categories WHERE name = 'Meals & Upkeep'");
  const catBooks   = await get("SELECT id FROM fee_categories WHERE name = 'Books & Materials'");

  const s1 = await get('SELECT id FROM students WHERE user_id = ?', [uS1.id]);
  const s2 = await get('SELECT id FROM students WHERE user_id = ?', [uS2.id]);
  const s3 = await get('SELECT id FROM students WHERE user_id = ?', [uS3.id]);
  const d1 = await get('SELECT id FROM donors WHERE user_id = ?',   [uD1.id]);

  const app1 = await run(
    `INSERT INTO applications
      (student_id, fee_category_id, title, amount_requested, amount_approved,
       academic_year, semester, reason, status, reviewed_by, reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, NOW())`,
    [s1.id, catTuition.id, 'Tuition Sponsorship 2024/2025', 85000, 85000,
     '2024/2025', 'Semester 1',
     'I am a third year student from a low-income family. My father recently lost his job and we cannot afford the current semester fees. I maintain a GPA of 3.7 and am committed to completing my degree.',
     admin.id]
  );
  await run(
    `INSERT INTO applications
      (student_id, fee_category_id, title, amount_requested,
       academic_year, semester, reason, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'under_review')`,
    [s2.id, catMeals.id, 'Meals Sponsorship Request', 24000, '2024/2025', 'Full Year',
     'I am unable to afford meal tickets this academic year. I rely on part-time work but earnings are insufficient.']
  );
  await run(
    `INSERT INTO applications
      (student_id, fee_category_id, title, amount_requested,
       academic_year, semester, reason, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [s3.id, catBooks.id, 'Books & Materials Support', 15000, '2024/2025', 'Semester 1',
     'As a fourth year student with a visual disability, I require specialised textbooks and adaptive materials.']
  );

  const sp = await run(
    `INSERT INTO sponsorships
      (donor_id, student_id, application_id, amount, fee_category_id,
       academic_year, semester, start_date, status, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE(), 'active', ?)`,
    [d1.id, s1.id, app1.insertId, 85000, catTuition.id, '2024/2025', 'Semester 1', admin.id]
  );

  await run(
    `INSERT INTO donations
      (sponsorship_id, donor_id, student_id, amount, currency,
       payment_method, transaction_reference, payment_status, payment_date, receipt_number)
     VALUES (?, ?, ?, ?, 'KES', 'bank_transfer', ?, 'completed', NOW(), ?)`,
    [sp.insertId, d1.id, s1.id, 85000, 'TRF-2024-001', 'RCP-20240001-ABCD']
  );

  await run('UPDATE donors SET total_donated = 85000 WHERE id = ?', [d1.id]);

  await run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
    [uS1.id, 'Application Approved',
     'Your tuition sponsorship application for 2024/2025 has been approved! KES 85,000 allocated.']);
  await run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'info')`,
    [uS2.id, 'Application Under Review',
     'Your meals sponsorship application is currently being reviewed.']);
  await run(`INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, 'success')`,
    [uD1.id, 'Sponsorship Confirmed',
     'Your sponsorship of KES 85,000 for a Computer Science student has been confirmed.']);

    console.log('[SEED] ✅ Database seeded successfully!');
  console.log('  Demo accounts: admin@sfsd.co.ke, student1-3@sfsd.co.ke, donor1-2@sfsd.co.ke');
}

module.exports = { seedDatabase };