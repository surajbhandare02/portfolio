export const profile = {
  brand: 'Suraj Bhandare',
  name: 'Suraj Vitthal Bhandare',
  firstNames: 'Suraj Vitthal',
  lastName: 'Bhandare',
  role: 'Software Developer',
  location: 'Kolhapur, Maharashtra, India',
  shortLocation: 'Kolhapur, Maharashtra',
  timeZone: 'Asia/Kolkata',
  email: 'bhandares71@gmail.com',
  availability: 'Open to SDE Internships & Software Developer Roles',
  introduction: 'Building production full-stack web applications, local-first software, and security-focused systems from Kolhapur, Maharashtra.',
  resume: '/Suraj-Vitthal-Bhandare-Resume.pdf',
  portrait: '/suraj.webp',
  github: 'https://github.com/surajbhandare02',
  linkedin: 'https://www.linkedin.com/in/suraj-bhandare02',
  orcid: 'https://orcid.org/0009-0004-5671-0447',
}

export const navigation = [
  { id: 'work', label: 'Work' }, { id: 'systems', label: 'Systems' }, { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' }, { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
] as const

export const categories = ['All', 'Full-Stack'] as const
export type Category = typeof categories[number]
export type Cover = 'campus' | 'interior'
export interface Project {
  id: Cover
  title: string
  category: Exclude<Category, 'All'>
  status: string
  summary: string
  stack?: string[]
  focus?: string[]
  context: string
  work: string[]
  outcome: string
  live?: string
  code?: string
}

export const projects: Project[] = [
  {
    id: 'campus', title: 'Educational Trust Management System', category: 'Full-Stack', status: 'Production Deployment',
    summary: 'A shared administration platform for schools and colleges, with institution-level records, fee workflows, and cloud media storage.',
    stack: ['React', 'Express.js', 'Firebase', 'Cloudflare R2'], live: 'https://tuljabhavanibss.in',
    context: 'Tuljabhavani Bahuuddeshiy Shikshan Sanstha manages education across multiple locations. Its office staff need to work with student records, fees, certificates, and reports in one place.',
    work: ['Built the administration interface in React and the application API with Express.js.', 'Organized student and fee records by institution with Firebase.', 'Integrated Cloudflare R2 for media files alongside the administrative records.'],
    outcome: 'Deployed for the educational trust and its multi-location workflows.',
  },
  {
    id: 'interior', title: 'Kadambari Store Management System', category: 'Full-Stack', status: 'Production Deployment',
    summary: 'Client, project, and expense tracking for a Livspace interior design franchise in Solapur.',
    stack: ['React', 'Node.js', 'Express.js', 'Firebase'], live: 'https://kadambariinterio.store',
    context: 'Kadambari Interio needed a single place to follow client work and the expenses attached to its interior design operations.',
    work: ['Developed client and project management views for daily store operations.', 'Connected the React interface to an Express.js backend and Firebase records.', 'Brought transactions and expenses together in a finance dashboard.'],
    outcome: 'Delivered a custom production web application for the Solapur franchise.',
  },

]

export const skills = [
  { title: 'Languages', icon: 'code', items: ['Java', 'JavaScript', 'C', 'C++', 'Python', 'SQL'] },
  { title: 'Frontend', icon: 'window', items: ['React.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'Bootstrap'] },
  { title: 'Backend & Databases', icon: 'database', items: ['Node.js', 'Express.js', 'MongoDB', 'MySQL', 'SQLite', 'Firebase', 'REST APIs'] },
  { title: 'Infrastructure & Security', icon: 'layers', items: ['Cloudflare R2', 'Docker', 'Git', 'GitHub', 'Linux', 'Postman', 'Vercel', 'Web Security & Vulnerability Assessment'] },
] as const

export const achievements = [
  { icon: 'book', title: 'Published author', detail: '“Digital Security and Ethical Solutions” at the Techno Societal International Conference (2024), with related work published in IJSART (2025).' },
  { icon: 'users', title: 'College Ambassador, Techfest IIT Bombay', detail: 'Coordinated regional campus outreach and workshops.' },
  { icon: 'code', title: 'Google India’s The Big Code 2026', detail: 'Finished the qualifier round on HackerEarth.' },
  { icon: 'award', title: 'Digital Electronic Circuits', detail: 'Certified by NPTEL / SWAYAM.' },
] as const

export const education = [
  { dates: '2025 – 2028', degree: 'B.Tech in Electronics & Computer Science Engineering', college: 'Dr. A. D. Shinde College of Engineering, Gadhinglaj', note: 'Shivaji University, Kolhapur' },
  { dates: '2023 – 2025', degree: 'Diploma in Information Technology', college: 'SVERI’s College of Engineering (Polytechnic), Pandharpur', note: '78.06%' },
  { dates: '2020 – 2022', degree: 'ITI in Refrigeration & Air Conditioning', college: 'Govt. ITI Kurduwadi', note: '76.33% · Rank Holder' },
] as const

export const socialLinks = [
  { label: 'GitHub', icon: 'github', href: profile.github },
  { label: 'CodeChef', icon: 'code', href: 'https://www.codechef.com/users/surya_types' },
  { label: 'LeetCode', icon: 'code', href: 'https://leetcode.com/u/bhandares71/' },
  { label: 'HackerRank', icon: 'code', href: 'https://www.hackerrank.com/profile/bhandares71' },
  { label: 'LinkedIn', icon: 'linkedin', href: profile.linkedin },
  { label: 'Email', icon: 'mail', href: 'mailto:' + profile.email },
  { label: 'ORCID', icon: 'orcid', href: profile.orcid },
] as const

type Architecture = { model: string; api: string; errors: string; deployment: string }
export const architecture: Record<Cover, Architecture> = {
  campus: { model: 'Student and fee records belong to an institution. Store media object references alongside their owning records.', api: 'Scope student, fee, and certificate operations to the signed-in institution. Authorize media access before issuing an upload URL.', errors: 'Reject records outside the institution scope and handle failed media uploads separately from student updates.', deployment: 'Documented stack: React, Express.js, Firebase, and Cloudflare R2.' },
  interior: { model: 'Connect each client to projects, transactions, and expenses. Derive financial totals from the underlying entries.', api: 'Keep store identity on the server when reading clients and updating project expenses.', errors: 'Validate amounts before writing and keep a failed expense editable for retry.', deployment: 'Documented stack: React, Node.js, Express.js, and Firebase.' },
}

interface Endpoint {
  title: string; method: 'GET' | 'POST'; path: string; flow: string; notes: string[]; request: string
  responses: {code: number; label: string; body: Record<string, unknown>}[]
}
export const endpoints: Endpoint[] = [
  { title: 'Authentication', method: 'POST', path: '/api/v1/auth/session', flow: 'Express middleware → credential verifier → session issuer',
    notes: ['Rate-limit access before expensive password verification. Verify the stored password hash with a password-hashing library.',
      'Issue a short-lived JWT in an HttpOnly, Secure cookie. Verify its signature, issuer, audience, and expiry before enforcing role and resource permissions.'],
    request: JSON.stringify({ email: 'staff@example.org', password: '••••••••••••' }, null, 2),
    responses: [{code:200,label:'OK',body:{session:{role:'staff',expiresInSeconds:900}}},{code:401,label:'Unauthorized',body:{error:'INVALID_CREDENTIALS'}},{code:429,label:'Too Many Requests',body:{error:'RATE_LIMITED',retryAfterSeconds:60}}] },
  { title: 'Media storage', method: 'POST', path: '/api/v1/storage/signed-url', flow: 'Node.js / Express authorization → R2 signer → direct client upload',
    notes: ['Validate the requested media type and check access to the owning institution. Generate the object key on the server.',
      'Bind the content type to a short-lived PUT signature. Verify the stored object before attaching it to a record.'],
    request: JSON.stringify({ institutionId:'inst_demo',contentType:'image/webp',purpose:'student-photo' },null,2),
    responses: [{code:200,label:'OK',body:{method:'PUT',uploadUrl:'https://media.example.org/uploads/demo?signature=example',expiresInSeconds:120}},{code:403,label:'Forbidden',body:{error:'OUT_OF_SCOPE'}},{code:415,label:'Unsupported Media Type',body:{error:'UNSUPPORTED_MEDIA_TYPE'}}] },
  { title: 'Fee ledger', method: 'POST', path: '/api/v1/ledger/transaction', flow: 'Schema validation → transactional ledger write → audit record',
    notes: ['Require a caller-scoped idempotency key and validate the amount in integer paise. Replay a successful request only when the payload matches.',
      'Commit the payment and audit row in one transaction. MongoDB, MySQL, and SQLite are alternative storage implementations for this pattern.'],
    request: 'Idempotency-Key: fee-demo-001\n\n' + JSON.stringify({studentId:'student_demo',amountPaise:250000,currency:'INR'},null,2),
    responses: [{code:201,label:'Created',body:{transactionId:'txn_demo',amountPaise:250000,auditRecorded:true}},{code:200,label:'OK',body:{transactionId:'txn_demo',replayed:true}},{code:409,label:'Conflict',body:{error:'IDEMPOTENCY_CONFLICT'}},{code:422,label:'Unprocessable Content',body:{error:'INVALID_AMOUNT'}}] },
  { title: 'Security audit', method: 'GET', path: '/api/v1/security/audit', flow: 'Role check → scoped policy review → defensive findings',
    notes: ['Validate and normalize inputs by schema. Bind query values as parameters and encode output for its rendering context.',
      'Restrict CORS to approved origins. Apply CSP to the HTML application and review access controls against OWASP guidance.'],
    request: 'Accept: application/json\nAuthorization: Bearer [redacted]\n\nNo request body.',
    responses: [{code:200,label:'OK',body:{scope:'demo',checks:{parameterizedQueries:'reviewed',cors:'allowlist',contentSecurityPolicy:'reviewed'}}},{code:401,label:'Unauthorized',body:{error:'AUTHENTICATION_REQUIRED'}},{code:403,label:'Forbidden',body:{error:'AUDITOR_ROLE_REQUIRED'}}] },
]


