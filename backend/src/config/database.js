const mysql = require('mysql2/promise');

let pool = null;

async function initDatabase() {
  pool = mysql.createPool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     parseInt(process.env.DB_PORT) || 3306,
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME     || 'sfsd_db',
    waitForConnections: true,
    connectionLimit:    10,
    queueLimit:         0,
    timezone:           '+00:00',
        timezone:           '+00:00',
    ssl: process.env.DB_SSL === 'true'
      ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
      : undefined,
  });

  const conn = await pool.getConnection();
  console.log(`[DB] Connected to MySQL — database: ${process.env.DB_NAME}`);
  conn.release();

  await createTables();
}

function getPool() {
  if (!pool) throw new Error('Database not initialised. Call initDatabase() first.');
  return pool;
}

async function run(sql, params = []) {
  const [result] = await getPool().execute(sql, params);
  return result;
}

async function all(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

async function get(sql, params = []) {
  const rows = await all(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

async function createTables() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS users (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      email      VARCHAR(191) UNIQUE NOT NULL,
      password   VARCHAR(255) NOT NULL,
      role       ENUM('admin','student','donor') NOT NULL,
      is_active  TINYINT(1) DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS students (
      id                     INT AUTO_INCREMENT PRIMARY KEY,
      user_id                INT UNIQUE NOT NULL,
      student_number         VARCHAR(50) UNIQUE NOT NULL,
      first_name             VARCHAR(100) NOT NULL,
      last_name              VARCHAR(100) NOT NULL,
      phone                  VARCHAR(20),
      date_of_birth          DATE,
      gender                 ENUM('male','female','other','prefer_not_to_say'),
      nationality            VARCHAR(100),
      id_number              VARCHAR(50) UNIQUE,
      institution            VARCHAR(200) NOT NULL,
      faculty                VARCHAR(150),
      course                 VARCHAR(150),
      year_of_study          TINYINT UNSIGNED,
      gpa                    DECIMAL(3,2),
      enrollment_status      ENUM('active','inactive','graduated','suspended') DEFAULT 'active',
      disability_status      TINYINT(1) DEFAULT 0,
      disability_description TEXT,
      guardian_name          VARCHAR(200),
      guardian_phone         VARCHAR(20),
      guardian_relationship  VARCHAR(100),
      bank_name              VARCHAR(150),
      bank_account           VARCHAR(50),
      bank_branch            VARCHAR(150),
      mpesa_number           VARCHAR(20),
      bio                    TEXT,
      profile_photo          VARCHAR(255),
      created_at             DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at             DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS donors (
      id                INT AUTO_INCREMENT PRIMARY KEY,
      user_id           INT UNIQUE NOT NULL,
      first_name        VARCHAR(100) NOT NULL,
      last_name         VARCHAR(100) NOT NULL,
      phone             VARCHAR(20),
      organization      VARCHAR(200),
      organization_type ENUM('individual','corporate','ngo','government','religious','other'),
      website           VARCHAR(255),
      bio               TEXT,
      total_donated     DECIMAL(15,2) DEFAULT 0.00,
      is_anonymous      TINYINT(1) DEFAULT 0,
      profile_photo     VARCHAR(255),
      created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at        DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS fee_categories (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      name        VARCHAR(150) NOT NULL,
      description TEXT,
      is_active   TINYINT(1) DEFAULT 1,
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS applications (
      id                   INT AUTO_INCREMENT PRIMARY KEY,
      student_id           INT NOT NULL,
      fee_category_id      INT NOT NULL,
      title                VARCHAR(255) NOT NULL,
      amount_requested     DECIMAL(15,2) NOT NULL,
      amount_approved      DECIMAL(15,2) DEFAULT 0.00,
      academic_year        VARCHAR(20) NOT NULL,
      semester             VARCHAR(50),
      reason               TEXT NOT NULL,
      supporting_documents JSON,
      status               ENUM('pending','under_review','approved','partially_approved','rejected','cancelled') DEFAULT 'pending',
      admin_notes          TEXT,
      reviewed_by          INT,
      reviewed_at          DATETIME,
      submitted_at         DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at           DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id)      REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (fee_category_id) REFERENCES fee_categories(id),
      FOREIGN KEY (reviewed_by)     REFERENCES users(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS sponsorships (
      id              INT AUTO_INCREMENT PRIMARY KEY,
      donor_id        INT NOT NULL,
      student_id      INT NOT NULL,
      application_id  INT,
      amount          DECIMAL(15,2) NOT NULL,
      fee_category_id INT,
      academic_year   VARCHAR(20) NOT NULL,
      semester        VARCHAR(50),
      start_date      DATE,
      end_date        DATE,
      status          ENUM('active','completed','paused','cancelled') DEFAULT 'active',
      is_recurring    TINYINT(1) DEFAULT 0,
      notes           TEXT,
      created_by      INT,
      created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (donor_id)        REFERENCES donors(id),
      FOREIGN KEY (student_id)      REFERENCES students(id),
      FOREIGN KEY (application_id)  REFERENCES applications(id),
      FOREIGN KEY (fee_category_id) REFERENCES fee_categories(id),
      FOREIGN KEY (created_by)      REFERENCES users(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS donations (
      id                    INT AUTO_INCREMENT PRIMARY KEY,
      sponsorship_id        INT,
      donor_id              INT NOT NULL,
      student_id            INT,
      amount                DECIMAL(15,2) NOT NULL,
      currency              VARCHAR(10) DEFAULT 'KES',
      payment_method        ENUM('mpesa','bank_transfer','card','cash','cheque','other'),
      transaction_reference VARCHAR(100),
      payment_status        ENUM('pending','completed','failed','refunded') DEFAULT 'pending',
      payment_date          DATETIME,
      notes                 TEXT,
      receipt_number        VARCHAR(50) UNIQUE,
      is_anonymous          TINYINT(1) DEFAULT 0,
      created_at            DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sponsorship_id) REFERENCES sponsorships(id),
      FOREIGN KEY (donor_id)       REFERENCES donors(id),
      FOREIGN KEY (student_id)     REFERENCES students(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS notifications (
      id         INT AUTO_INCREMENT PRIMARY KEY,
      user_id    INT NOT NULL,
      title      VARCHAR(255) NOT NULL,
      message    TEXT NOT NULL,
      type       ENUM('info','success','warning','error') DEFAULT 'info',
      is_read    TINYINT(1) DEFAULT 0,
      link       VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,

    `CREATE TABLE IF NOT EXISTS audit_logs (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      user_id     INT,
      action      VARCHAR(100) NOT NULL,
      resource    VARCHAR(100) NOT NULL,
      resource_id INT,
      details     JSON,
      ip_address  VARCHAR(45),
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`,
  ];

  for (const sql of statements) {
    await getPool().execute(sql);
  }
  console.log('[DB] All tables verified / created.');
}

module.exports = { initDatabase, getPool, run, all, get };