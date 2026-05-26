import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Job from '../models/Job.js';

dotenv.config();

const jobsData = [
  {
    title: "Frontend Developer (React)",
    company: "TechNova Solutions",
    location: "San Francisco, CA",
    type: "remote",
    salaryRange: "₹90,000 - ₹120,000",
    requiredSkills: ["JavaScript", "React", "CSS", "HTML", "Git", "REST APIs"],
    description: "Seeking a passionate React Developer to architect and construct premium modern web interfaces. You will cooperate closely with product design teams to translate wireframes into interactive user-friendly SPAs."
  },
  {
    title: "MERN Stack Developer",
    company: "ByteCraft Labs",
    location: "Austin, TX",
    type: "hybrid",
    salaryRange: "₹95,000 - ₹130,000",
    requiredSkills: ["JavaScript", "React", "Node.js", "Express", "MongoDB", "Git"],
    description: "Join our agile engineering squad to construct robust, high-performance web products. Responsible for developing dynamic user components and integrating MongoDB backed secure API endpoints."
  },
  {
    title: "Full Stack Engineer II",
    company: "Apex Global",
    location: "New York, NY",
    type: "onsite",
    salaryRange: "₹110,000 - ₹145,000",
    requiredSkills: ["JavaScript", "React", "Node.js", "Express", "MongoDB", "REST APIs", "TypeScript", "Docker"],
    description: "Senior full stack contributor responsible for designing scalable SaaS infrastructure, containerizing development packages, and optimizing system databases."
  },
  {
    title: "Cloud DevOps Architect",
    company: "SaaSify Inc",
    location: "Seattle, WA",
    type: "remote",
    salaryRange: "₹130,000 - ₹165,000",
    requiredSkills: ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Terraform", "Git"],
    description: "Spearhead our cloud infrastructure automation, security integrations, and zero-downtime release pipelines. Deep expertise in Terraform and AWS cluster monitoring required."
  },
  {
    title: "Junior Site Reliability Engineer",
    company: "DataShield Security",
    location: "Denver, CO",
    type: "hybrid",
    salaryRange: "₹85,000 - ₹110,000",
    requiredSkills: ["Linux", "Docker", "AWS", "CI/CD", "Bash", "Git"],
    description: "Ensure high availability and fault tolerance of core services. You will script log analysis monitors, coordinate backups, and deploy secure load balancers."
  },
  {
    title: "UI/UX Designer",
    company: "CreativeFlow Studio",
    location: "Los Angeles, CA",
    type: "remote",
    salaryRange: "₹75,000 - ₹105,000",
    requiredSkills: ["Figma", "User Research", "Wireframing", "Prototyping", "Design Systems"],
    description: "We are building the next generation of mobile apps. Looking for a talented designer to run customer interviews, craft interactive Figma canvases, and align developers on visual themes."
  },
  {
    title: "Associate Product Designer",
    company: "Aura FinTech",
    location: "Chicago, IL",
    type: "hybrid",
    salaryRange: "₹80,000 - ₹115,000",
    requiredSkills: ["Figma", "User Research", "Wireframing", "Visual Design", "Design Systems"],
    description: "Design consumer-grade banking modules. Synthesize wireframe mockups, compile visual assets, and establish consistent CSS token structures across components."
  },
  {
    title: "Associate Data Scientist",
    company: "Insight Analytics",
    location: "Boston, MA",
    type: "onsite",
    salaryRange: "₹95,000 - ₹125,000",
    requiredSkills: ["Python", "SQL", "Pandas", "NumPy", "Data Visualization", "Statistics"],
    description: "Work with engineering and marketing data pools to run statistical regressions, create regression forecasts, and visualize user retention trends on interactive panels."
  },
  {
    title: "Machine Learning Associate",
    company: "Cortex AI Systems",
    location: "San Jose, CA",
    type: "remote",
    salaryRange: "₹110,000 - ₹140,000",
    requiredSkills: ["Python", "SQL", "Machine Learning", "Pandas", "NumPy", "Statistics"],
    description: "Develop predictive NLP neural libraries. Clean high-volume text datasets, tune neural models, and run A/B testing cycles."
  },
  {
    title: "Junior Product Manager",
    company: "LaunchPad Tech",
    location: "Atlanta, GA",
    type: "remote",
    salaryRange: "₹80,000 - ₹100,000",
    requiredSkills: ["Product Strategy", "Agile Methodologies", "Roadmapping", "Communication", "User Stories"],
    description: "Bridge customer surveys with technical implementation. Author user-stories, coordinate design review sessions, and prioritize roadmap tasks inside Jira."
  },
  {
    title: "Technical Product Owner",
    company: "Zenith Software",
    location: "Phoenix, AZ",
    type: "hybrid",
    salaryRange: "₹95,000 - ₹130,000",
    requiredSkills: ["Agile Methodologies", "Roadmapping", "Communication", "User Stories", "Analytics"],
    description: "Manage developmental backlogs for cloud enterprise applications. Lead scrum sprints, run feedback reviews, and align features with market analyses."
  },
  {
    title: "Security Operations Analyst (SOC)",
    company: "CyberGuardians",
    location: "Dallas, TX",
    type: "hybrid",
    salaryRange: "₹80,000 - ₹105,000",
    requiredSkills: ["Network Security", "SIEM", "Linux", "Risk Assessment"],
    description: "Monitor enterprise network streams for active exploits. Parse firewall telemetry, coordinate incident responses, and run network security scans."
  },
  {
    title: "Penetration Tester",
    company: "RedTeam Penetrations",
    location: "Salt Lake City, UT",
    type: "remote",
    salaryRange: "₹100,000 - ₹135,000",
    requiredSkills: ["Network Security", "Penetration Testing", "Linux", "Python", "Cryptography"],
    description: "Conduct ethical hacking audits against legacy banking architectures. Write specialized vulnerability reports detailing exploit patches and security risk scopes."
  },
  {
    title: "Digital Marketing Analyst",
    company: "GrowthHacker Agency",
    location: "Miami, FL",
    type: "remote",
    salaryRange: "₹65,000 - ₹85,000",
    requiredSkills: ["Analytics", "Communication", "Data Visualization", "Statistics"],
    description: "Optimize digital advertising campaigns. Create automated dashboards analyzing click-through rates, client acquisition costs, and SEO keywords ranking."
  },
  {
    title: "Database Administrator",
    company: "OmniData Corp",
    location: "Houston, TX",
    type: "hybrid",
    salaryRange: "₹90,000 - ₹120,000",
    requiredSkills: ["SQL", "Linux", "Git", "Risk Assessment"],
    description: "Maintain core SQL cluster servers. Set secure access policies, optimize query index runtimes, and administer daily cold backup registers."
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/career_counseling';
    console.log(`Connecting to MongoDB at: ₹{mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('MongoDB connection successful.');

    // Clear existing data
    console.log('Clearing old collections...');
    await User.deleteMany({});
    await Job.deleteMany({});
    console.log('Collections cleared.');

    // Create user profiles
    console.log('Hashing passwords...');
    const hashedUserPassword = await bcrypt.hash('user123', 10);
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);

    const standardUser = new User({
      name: "Alex Candidate",
      email: "user@careerai.com",
      password: hashedUserPassword,
      role: "candidate",
      readinessScore: 65,
      targetRole: "Software Engineer (Full Stack)",
      skills: ["JavaScript", "React", "CSS", "HTML", "Git"],
      experienceLevel: "0-2 years",
      education: "B.S. in Computer Science",
      bio: "Ambitious frontend programmer focusing on mastering node systems and building slick micro-animated interfaces.",
      theme: "dark"
    });

    const adminUser = new User({
      name: "Sarah Admin",
      email: "admin@careerai.com",
      password: hashedAdminPassword,
      role: "admin",
      readinessScore: 95,
      skills: ["Agile Methodologies", "Roadmapping", "Communication"],
      experienceLevel: "5-10 years",
      theme: "dark"
    });

    console.log('Saving default users...');
    await standardUser.save();
    await adminUser.save();
    console.log('Default users successfully created.');

    // Seeding jobs
    console.log('Seeding job listings...');
    const jobs = await Job.insertMany(jobsData);
    console.log(`Successfully seeded ₹{jobs.length} premium job opportunities!`);

    // Let's reference some saved jobs on standard user for richer initial dashboards
    standardUser.savedJobs.push(jobs[0]._id, jobs[1]._id);
    await standardUser.save();
    console.log('Added initial saved jobs to Candidate user.');

    console.log('Database seeding process completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Database seeding error:', error);
    process.exit(1);
  }
};

seedDB();
