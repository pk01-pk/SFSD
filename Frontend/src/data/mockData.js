// ─────────────────────────────────────────────
//  SFSD — Mock Data
// ─────────────────────────────────────────────

export const MOCK_USERS = [
  { id: 'STU-001', name: 'Amara Kamau',      email: 'amara@uni.ac.ke',      password: 'password123', role: 'student' },
  { id: 'DON-001', name: 'James Kariuki',    email: 'info@techfund.ke',     password: 'password123', role: 'donor' },
  { id: 'ADM-001', name: 'Admin User',       email: 'admin@sfsd.edu',       password: 'password123', role: 'admin' },
  { id: 'COO-001', name: 'Coordinator User', email: 'coordinator@sfsd.edu', password: 'password123', role: 'coordinator' },
];

export const STUDENTS = [
  { id: 'STU-001', name: 'Amara Kamau',    program: 'Computer Science',      year: 3, gpa: 3.8, status: 'active',    funded: 45000,  email: 'amara@uni.ac.ke',   phone: '+254 712 345 678', joined: '2022-09-01' },
  { id: 'STU-002', name: 'Brian Mwangi',   program: 'Electrical Engineering', year: 2, gpa: 3.5, status: 'active',    funded: 30000,  email: 'brian@uni.ac.ke',   phone: '+254 723 456 789', joined: '2023-09-01' },
  { id: 'STU-003', name: 'Cynthia Ouma',   program: 'Medicine',              year: 4, gpa: 3.9, status: 'pending',   funded: 0,      email: 'cynthia@uni.ac.ke', phone: '+254 734 567 890', joined: '2021-09-01' },
  { id: 'STU-004', name: 'David Waweru',   program: 'Business Administration',year: 1, gpa: 3.2, status: 'active',   funded: 25000,  email: 'david@uni.ac.ke',   phone: '+254 745 678 901', joined: '2024-09-01' },
  { id: 'STU-005', name: 'Esther Njeri',   program: 'Law',                   year: 3, gpa: 3.7, status: 'suspended', funded: 0,      email: 'esther@uni.ac.ke',  phone: '+254 756 789 012', joined: '2022-09-01' },
  { id: 'STU-006', name: 'Felix Otieno',   program: 'Computer Science',      year: 2, gpa: 3.4, status: 'active',    funded: 40000,  email: 'felix@uni.ac.ke',   phone: '+254 767 890 123', joined: '2023-09-01' },
  { id: 'STU-007', name: 'Grace Achieng',  program: 'Pharmacy',              year: 5, gpa: 3.6, status: 'active',    funded: 55000,  email: 'grace@uni.ac.ke',   phone: '+254 778 901 234', joined: '2020-09-01' },
  { id: 'STU-008', name: 'Hassan Omar',    program: 'Civil Engineering',     year: 2, gpa: 3.3, status: 'pending',   funded: 0,      email: 'hassan@uni.ac.ke',  phone: '+254 789 012 345', joined: '2023-09-01' },
];

export const DONORS = [
  { id: 'DON-001', name: 'TechFund Kenya',    type: 'Corporate',    email: 'info@techfund.ke',   total: 500000, students: 12, status: 'active',   focus: 'STEM',         since: 2022, contact: 'James Kariuki' },
  { id: 'DON-002', name: 'Alumni Circle',     type: 'Alumni Group', email: 'alumni@sfsd.edu',    total: 320000, students: 8,  status: 'active',   focus: 'All programs', since: 2021, contact: 'Mary Wanjiku' },
  { id: 'DON-003', name: 'Dana Donor',        type: 'Individual',   email: 'dana@donor.org',     total: 120000, students: 3,  status: 'active',   focus: 'Medicine',     since: 2024, contact: 'Dana Donor' },
  { id: 'DON-004', name: 'Green Future Fund', type: 'NGO',          email: 'hello@gff.org',      total: 250000, students: 6,  status: 'inactive', focus: 'Environment',  since: 2023, contact: 'Samuel Ndung\'u' },
  { id: 'DON-005', name: 'Safaricom Foundation', type: 'Corporate', email: 'csr@safaricom.co.ke',total: 800000, students: 20, status: 'active',   focus: 'Technology',   since: 2020, contact: 'Wambui Njoroge' },
];

export const APPLICATIONS = [
  { id: 'APP-001', studentId: 'STU-001', student: 'Amara Kamau',    program: 'Computer Science Y3',      amount: 45000, term: 'Sem 1 2026', status: 'pending',  gpa: 3.8, submitted: '2026-06-12', income: 'Below 100K',  statement: 'Single-parent household. Father passed in 2023. Excelling academically despite financial hardship. Top 10% of class.' },
  { id: 'APP-002', studentId: 'STU-002', student: 'Brian Mwangi',   program: 'Engineering Y2',            amount: 30000, term: 'Sem 1 2026', status: 'approved', gpa: 3.5, submitted: '2026-06-11', income: '100K–300K',   statement: 'Lost family breadwinner. Needs continued support to avoid dropping out of engineering program.' },
  { id: 'APP-003', studentId: 'STU-003', student: 'Cynthia Ouma',   program: 'Medicine Y4',              amount: 60000, term: 'Sem 1 2026', status: 'review',   gpa: 3.9, submitted: '2026-06-10', income: 'Below 100K',  statement: 'Merit-based application. Ranked 2nd in Faculty of Medicine. Rural background, no parental income.' },
  { id: 'APP-004', studentId: 'STU-004', student: 'David Waweru',   program: 'Business Admin Y1',        amount: 25000, term: 'Sem 1 2026', status: 'rejected', gpa: 3.2, submitted: '2026-06-08', income: '300K–500K',   statement: 'General financial need. Application rejected: income threshold exceeded.' },
  { id: 'APP-005', studentId: 'STU-005', student: 'Esther Njeri',   program: 'Law Y3',                   amount: 45000, term: 'Sem 1 2026', status: 'pending',  gpa: 3.7, submitted: '2026-06-07', income: 'Below 100K',  statement: 'Parent lost employment. High academic performer. Served as Law Society treasurer.' },
  { id: 'APP-006', studentId: 'STU-006', student: 'Felix Otieno',   program: 'Computer Science Y2',      amount: 40000, term: 'Sem 1 2026', status: 'approved', gpa: 3.4, submitted: '2026-06-06', income: '100K–300K',   statement: 'Orphaned at 16. Raised by grandmother. Passionate about software development. Won national coding competition.' },
  { id: 'APP-007', studentId: 'STU-007', student: 'Grace Achieng',  program: 'Pharmacy Y5',             amount: 55000, term: 'Sem 1 2026', status: 'review',   gpa: 3.6, submitted: '2026-06-05', income: 'Below 100K',  statement: 'Final year student. Excellent clinical placement reviews. Needs support for final year project fees.' },
];

export const MATCHES = [
  { id: 'M-001', studentId: 'STU-001', student: 'Amara Kamau',   program: 'CS Y3',         gpa: 3.8, need: 45000, donorId: 'DON-001', donor: 'TechFund Kenya',       donorFocus: 'STEM', score: 97, status: 'pending' },
  { id: 'M-002', studentId: 'STU-003', student: 'Cynthia Ouma',  program: 'Medicine Y4',   gpa: 3.9, need: 60000, donorId: 'DON-002', donor: 'Alumni Circle',         donorFocus: 'All',  score: 91, status: 'pending' },
  { id: 'M-003', studentId: 'STU-006', student: 'Felix Otieno',  program: 'CS Y2',         gpa: 3.4, need: 40000, donorId: 'DON-001', donor: 'TechFund Kenya',       donorFocus: 'STEM', score: 85, status: 'pending' },
  { id: 'M-004', studentId: 'STU-005', student: 'Esther Njeri',  program: 'Law Y3',        gpa: 3.7, need: 45000, donorId: 'DON-003', donor: 'Dana Donor',           donorFocus: 'Merit',score: 80, status: 'pending' },
  { id: 'M-005', studentId: 'STU-007', student: 'Grace Achieng', program: 'Pharmacy Y5',   gpa: 3.6, need: 55000, donorId: 'DON-005', donor: 'Safaricom Foundation', donorFocus: 'Tech', score: 78, status: 'pending' },
];

export const TRANSACTIONS = [
  { id: 'TXN-001', date: '2026-06-12', desc: 'Disbursement — Amara K.      Sem 1 2026', amount: 45000,  type: 'debit',  status: 'completed', ref: 'APP-001' },
  { id: 'TXN-002', date: '2026-06-10', desc: 'Pledge received — TechFund KE Q2 2026',  amount: 200000, type: 'credit', status: 'completed', ref: 'DON-001' },
  { id: 'TXN-003', date: '2026-06-05', desc: 'Disbursement — Brian M.       Sem 1 2026', amount: 30000,  type: 'debit',  status: 'completed', ref: 'APP-002' },
  { id: 'TXN-004', date: '2026-05-30', desc: 'Disbursement — Felix O.       Sem 1 2026', amount: 40000,  type: 'debit',  status: 'pending',   ref: 'APP-006' },
  { id: 'TXN-005', date: '2026-05-28', desc: 'Pledge received — Alumni Circle H1 2026', amount: 100000, type: 'credit', status: 'completed', ref: 'DON-002' },
  { id: 'TXN-006', date: '2026-05-15', desc: 'Disbursement — Grace A.       Sem 2 2025', amount: 55000,  type: 'debit',  status: 'completed', ref: 'APP-007' },
];

export const CHART_MONTHLY = [
  { month: 'Jan', applications: 24, approved: 18, disbursed: 810 },
  { month: 'Feb', applications: 31, approved: 22, disbursed: 990 },
  { month: 'Mar', applications: 28, approved: 25, disbursed: 1125 },
  { month: 'Apr', applications: 42, approved: 30, disbursed: 1350 },
  { month: 'May', applications: 38, approved: 34, disbursed: 1530 },
  { month: 'Jun', applications: 51, approved: 41, disbursed: 1845 },
];

export const DONOR_TYPES = [
  { name: 'Corporate', value: 45 },
  { name: 'Individual', value: 25 },
  { name: 'Alumni',     value: 20 },
  { name: 'NGO',        value: 10 },
];

export const fmtKES = (n) => `KES ${Number(n).toLocaleString('en-KE')}`;
export const fmtDate = (s) => new Date(s).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });