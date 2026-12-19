// In-memory data store. This replaces a database for this class demo,
// so all data resets when the server restarts.
import "server-only";
import bcrypt from "bcryptjs";

// Exported so the login page can show the same credentials we seed.
export const DEMO_ACCOUNTS = [
  { name: "Demo Admin", email: "admin@demo.com", password: "admin123", role: "admin" },
  { name: "Demo Employer", email: "employer@demo.com", password: "employer123", role: "employer" },
  { name: "Demo Seeker", email: "seeker@demo.com", password: "seeker123", role: "job_seeker" },
];

// Every record gets an id and createdAt here, so no caller can forget them.
function buildRecord(data) {
  return {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
}

// Deadlines are relative to today, so the sample jobs never start out expired.
function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function createSeededStore() {
  const users = DEMO_ACCOUNTS.map((account) =>
    buildRecord({
      ...account,
      // Never keep plain passwords, even for demo users.
      password: bcrypt.hashSync(account.password, 10),
      isActive: true,
    })
  );

  const employer = users.find((user) => user.role === "employer");

  const company = buildRecord({
    ownerId: employer.id,
    name: "Demo Tech Ltd",
    description: "A small software company building web products.",
    location: "Dhaka",
    website: "https://example.com",
  });

  const jobs = [
    {
      title: "Frontend Developer",
      description: "Build responsive user interfaces with React and Next.js.",
      skills: ["React", "Next.js", "Tailwind CSS"],
      location: "Dhaka",
      jobType: "full_time",
      experienceLevel: "mid",
      salaryMin: 60000,
      salaryMax: 90000,
      deadline: daysFromNow(30),
    },
    {
      title: "Backend Developer",
      description: "Design and maintain REST APIs for our products.",
      skills: ["Node.js", "REST API", "JavaScript"],
      location: "Dhaka",
      jobType: "full_time",
      experienceLevel: "senior",
      salaryMin: 90000,
      salaryMax: 140000,
      deadline: daysFromNow(45),
    },
    {
      title: "UI/UX Designer",
      description: "Create wireframes and prototypes for web applications.",
      skills: ["Figma", "Prototyping", "User Research"],
      location: "Chattogram",
      jobType: "contract",
      experienceLevel: "mid",
      salaryMin: 50000,
      salaryMax: 75000,
      deadline: daysFromNow(20),
    },
    {
      title: "Junior QA Engineer",
      description: "Test new features and report bugs clearly.",
      skills: ["Manual Testing", "Bug Reporting"],
      location: "Remote",
      jobType: "remote",
      experienceLevel: "entry",
      salaryMin: 30000,
      salaryMax: 45000,
      deadline: daysFromNow(25),
    },
    {
      title: "Web Development Intern",
      description: "Learn web development by working with our engineers.",
      skills: ["HTML", "CSS", "JavaScript"],
      location: "Sylhet",
      jobType: "internship",
      experienceLevel: "entry",
      salaryMin: 10000,
      salaryMax: 15000,
      deadline: daysFromNow(15),
    },
  ].map((job) =>
    buildRecord({
      ...job,
      companyId: company.id,
      postedBy: employer.id,
      status: "open",
    })
  );

  return { users, companies: [company], jobs, applications: [] };
}

// Hot reload runs this file again. Keeping the store on globalThis means
// data survives, and seeding happens only once per server start.
const store = (globalThis.__store ??= createSeededStore());

// A typo in a collection name should fail with a clear message.
function getCollection(name) {
  if (!Object.hasOwn(store, name)) {
    throw new Error(`Unknown collection: ${name}`);
  }
  return store[name];
}

// Helpers return copies, so data can only be changed through create/update/remove.

export function findById(collection, id) {
  const record = getCollection(collection).find((item) => item.id === id);
  return record ? { ...record } : null;
}

// Example: findMany("jobs", (job) => job.status === "open")
export function findMany(collection, filter = () => true) {
  return getCollection(collection)
    .filter(filter)
    .map((item) => ({ ...item }));
}

export function create(collection, data) {
  const record = buildRecord(data);
  getCollection(collection).push(record);
  return { ...record };
}

export function update(collection, id, changes) {
  const record = getCollection(collection).find((item) => item.id === id);
  if (!record) return null;

  // id and createdAt must never change, because other records link by id.
  Object.assign(record, changes, { id: record.id, createdAt: record.createdAt });
  return { ...record };
}

// Returns true if a record was removed, false if the id was not found.
export function remove(collection, id) {
  const items = getCollection(collection);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return false;

  items.splice(index, 1);
  return true;
}
