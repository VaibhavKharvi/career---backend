// Dynamic Client/Server Mock AI Engine
// Evaluates inputs logically and builds high-quality personalized outputs.

// Pool of default mock careers
const CAREER_POOL = {
  "Software Engineer (Full Stack)": {
    skills: ["JavaScript", "React", "Node.js", "Express", "MongoDB", "CSS", "HTML", "Git", "REST APIs"],
    salary: "₹85,000 - ₹140,000",
    demand: "High",
    growth: "18% projected growth over 5 years. Expanding rapidly due to SaaS and cloud services adoption.",
    keywords: ["Redux", "Docker", "AWS", "CI/CD", "TypeScript", "SQL", "Jest", "Microservices"]
  },
  "Data Scientist": {
    skills: ["Python", "R", "SQL", "Machine Learning", "Pandas", "NumPy", "Data Visualization", "Statistics"],
    salary: "₹95,000 - ₹160,000",
    demand: "High",
    growth: "22% projected growth over 5 years. Driven by corporate reliance on predictive telemetry and big data.",
    keywords: ["Scikit-Learn", "TensorFlow", "PyTorch", "Spark", "Tableau", "AWS", "A/B Testing"]
  },
  "UI/UX Designer": {
    skills: ["Figma", "User Research", "Wireframing", "Prototyping", "Information Architecture", "Visual Design", "Design Systems"],
    salary: "₹70,000 - ₹125,000",
    demand: "Medium-High",
    growth: "12% projected growth over 5 years. Accelerated by digital transformation and mobile-first product launches.",
    keywords: ["Interaction Design", "Adobe XD", "Typography", "Usability Testing", "HTML/CSS", "Customer Journeys"]
  },
  "DevOps Engineer": {
    skills: ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Bash", "Terraform", "Git", "Nginx"],
    salary: "₹95,000 - ₹155,000",
    demand: "High",
    growth: "25% projected growth over 5 years. Extreme demand as companies shift legacy systems to reliable cloud structures.",
    keywords: ["Ansible", "Jenkins", "Prometheus", "Grafana", "YAML", "Security", "GitHub Actions"]
  },
  "Product Manager": {
    skills: ["Product Strategy", "Agile Methodologies", "Roadmapping", "Market Analysis", "User Stories", "Analytics", "Communication"],
    salary: "₹90,000 - ₹150,000",
    demand: "Medium-High",
    growth: "10% projected growth over 5 years. Increasingly vital for bridging technical developers with business goals.",
    keywords: ["Jira", "Mixpanel", "Scrum Master", "Product Lifecycle", "Wireframing", "SQL", "KPI Tracking"]
  },
  "Cybersecurity Analyst": {
    skills: ["Network Security", "Penetration Testing", "SIEM", "Linux", "Python", "Cryptography", "Risk Assessment", "Firewalls"],
    salary: "₹80,000 - ₹135,000",
    demand: "High",
    growth: "31% projected growth over 5 years. Skyrocketing due to global increase in cloud exploits and corporate compliance audits.",
    keywords: ["Wireshark", "Metasploit", "CompTIA Security+", "CISSP", "Incident Response", "Vulnerability Scanning"]
  }
};

// 1. Resume Analyzer
export const analyzeResume = (fileName, resumeText = "") => {
  // Simple heuristic token extraction
  const lowerText = resumeText.toLowerCase() + " " + fileName.toLowerCase();
  
  // Detect match rate with various domains
  let score = 55; // base score
  const strengths = [];
  const weaknesses = [];
  const missingKeywords = [];
  const formattingSuggestions = "Your overall document layout is readable, but structure can be polished. Try converting text blocks into bulleted accomplishments. Avoid double-column designs, as legacy ATS readers read row-by-row and often scramble double columns. Always save your file in .pdf or standard Microsoft .docx formats.";
  const actionableTips = [
    "Quantify your accomplishments: change 'Developed websites' to 'Developed 4 modern SPA responsive layouts resulting in a 25% increase in site load times'.",
    "Tailor your profile: add professional summary sections containing 3-4 direct keywords of your target roles.",
    "Add a dedicated Skills Matrix section grouped logically (e.g. Languages, Libraries, Tools)."
  ];

  // Logic evaluations
  if (lowerText.includes("react") || lowerText.includes("javascript") || lowerText.includes("html") || lowerText.includes("node")) {
    score += 15;
    strengths.push("Excellent display of frontend programming core fundamentals (JavaScript, Web APIs).");
  } else {
    weaknesses.push("Relatively weak core programming layout; add more standard frontend/scripting languages.");
    missingKeywords.push("JavaScript", "React.js", "Node.js");
  }

  if (lowerText.includes("docker") || lowerText.includes("kubernetes") || lowerText.includes("aws") || lowerText.includes("cicd") || lowerText.includes("git")) {
    score += 10;
    strengths.push("Demonstrates understanding of containerization or infrastructure management (Docker/AWS).");
  } else {
    weaknesses.push("Lacks evidence of cloud deployment and modern container orchestrations.");
    missingKeywords.push("Docker", "AWS", "CI/CD Pipeline");
  }

  if (lowerText.length > 500) {
    score += 10;
    strengths.push("Good descriptive depth in previous experience logs.");
  } else {
    score -= 10;
    weaknesses.push("Extremely brief descriptions. Add detailed responsibilities under previous employments.");
    actionableTips.push("Ensure your resume has at least 350-500 words to cover comprehensive background records.");
  }

  // Cap score
  score = Math.min(Math.max(score, 15), 98);

  if (strengths.length === 0) {
    strengths.push("Neat visual division of sections.", "Clean layout font choices.");
  }
  if (weaknesses.length === 0) {
    weaknesses.push("Missing strong metric indicators under accomplishments.");
  }
  if (missingKeywords.length === 0) {
    missingKeywords.push("TypeScript", "Jest Testing Framework", "Agile Scrum");
  }

  return {
    atsScore: score,
    strengths,
    weaknesses,
    missingKeywords,
    formattingSuggestions,
    actionableTips
  };
};

// 2. Career Recommendations
export const getCareerRecommendations = (education, skillsStr, interestsStr, experience, workType) => {
  const userSkills = skillsStr.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const userInterests = interestsStr.split(',').map(i => i.trim().toLowerCase()).filter(Boolean);

  const recommendations = [];

  for (const [careerName, details] of Object.entries(CAREER_POOL)) {
    let matchPoints = 30; // baseline

    // Skill matches
    const matchingSkills = details.skills.filter(skill => 
      userSkills.some(us => us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us))
    );
    matchPoints += (matchingSkills.length / details.skills.length) * 40;

    // Interest matches
    if (careerName.toLowerCase().includes("engineer") && (userInterests.includes("coding") || userInterests.includes("software") || userInterests.includes("tech") || userInterests.includes("math"))) {
      matchPoints += 20;
    }
    if (careerName.toLowerCase().includes("design") && (userInterests.includes("design") || userInterests.includes("art") || userInterests.includes("creative") || userInterests.includes("ux"))) {
      matchPoints += 20;
    }
    if (careerName.toLowerCase().includes("science") && (userInterests.includes("data") || userInterests.includes("analytics") || userInterests.includes("ai") || userInterests.includes("math"))) {
      matchPoints += 20;
    }
    if (careerName.toLowerCase().includes("manager") && (userInterests.includes("management") || userInterests.includes("product") || userInterests.includes("business") || userInterests.includes("leadership"))) {
      matchPoints += 20;
    }

    const matchPercentage = Math.min(Math.round(matchPoints), 95);

    // Dynamic job titles recommendation
    let recommendedTitles = [];
    if (careerName.includes("Full Stack")) {
      recommendedTitles = ["Junior Full Stack Developer", "MERN Stack Engineer", "Node.js Backend Developer", "Frontend React Architect", "Software Engineer II"];
    } else if (careerName.includes("Data Scientist")) {
      recommendedTitles = ["Junior Data Scientist", "Data Telemetry Analyst", "Machine Learning Associate", "AI Prompt Architect", "BI Developer"];
    } else if (careerName.includes("UX Designer")) {
      recommendedTitles = ["UI Designer", "UX Researcher", "Product Designer", "Interaction Architect", "Figma Design Specialist"];
    } else if (careerName.includes("DevOps")) {
      recommendedTitles = ["Cloud Solutions Engineer", "SRE (Site Reliability Engineer)", "CI/CD Engineer", "Kubernetes Operator", "Systems Architect"];
    } else if (careerName.includes("Product Manager")) {
      recommendedTitles = ["Associate Product Manager", "Technical Product Owner", "Agile Consultant", "Growth Product Manager", "Business Analyst"];
    } else {
      recommendedTitles = ["Cybersecurity Architect", "Security Operations Center (SOC) Analyst", "Penetration Tester", "Information Security Officer", "Ethical Hacker"];
    }

    recommendations.push({
      pathName: careerName,
      matchPercentage,
      salaryRange: details.salary,
      requiredSkills: details.skills,
      industryDemand: details.demand,
      growthOutlook: details.growth,
      recommendedTitles
    });
  }

  // Sort by match percentage
  recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);

  // Return top 3 paths
  return recommendations.slice(0, 3);
};

// 3. Skill Gap Analyzer
export const analyzeSkillGap = (userSkillsArray, targetRole) => {
  const targetObj = CAREER_POOL[targetRole] || CAREER_POOL["Software Engineer (Full Stack)"];
  
  const userSkillsSet = new Set(userSkillsArray.map(s => s.toLowerCase().trim()));
  const missingSkills = [];
  const matchedSkills = [];

  targetObj.skills.forEach(skill => {
    const isMatched = Array.from(userSkillsSet).some(us => us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us));
    if (isMatched) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const priorityRanking = missingSkills.map((skill, index) => {
    let priority = "Medium";
    let timeEst = "3 weeks";
    if (index === 0) { priority = "High"; timeEst = "4-5 weeks"; }
    else if (index === missingSkills.length - 1) { priority = "Low"; timeEst = "1-2 weeks"; }
    return {
      skill,
      priority,
      timeEstimate: timeEst,
      recommendation: `Complete interactive tutorials on ${skill}, build 2 mini-applications incorporating ${skill}, and review API documentations.`
    };
  });

  // Calculate readiness score
  const totalSkills = targetObj.skills.length;
  const matchRate = Math.round((matchedSkills.length / totalSkills) * 100);
  
  return {
    targetRole,
    matchedSkills,
    missingSkills,
    priorityRanking,
    skillReadinessScore: Math.max(matchRate, 15) // minimum baseline of 15%
  };
};

// 4. Learning Roadmap Generator
export const generateRoadmap = (targetRole) => {
  const targetObj = CAREER_POOL[targetRole] || CAREER_POOL["Software Engineer (Full Stack)"];
  
  const roadmapWeeks = [];
  const totalWeeks = 8;

  // Split target skills across weeks
  const skillsToTeach = [...targetObj.skills, ...(targetObj.keywords || [])];
  
  for (let i = 1; i <= totalWeeks; i++) {
    const sliceIndex = Math.floor((skillsToTeach.length / totalWeeks) * (i - 1));
    const nextSliceIndex = Math.floor((skillsToTeach.length / totalWeeks) * i);
    const weekSkills = skillsToTeach.slice(sliceIndex, nextSliceIndex);

    roadmapWeeks.push({
      week: i,
      title: `Week ${i}: Master ${weekSkills.slice(0, 2).join(' & ') || 'Advanced Standards'}`,
      objective: `Acquire conceptual fundamentals and build active coding modules focusing on ${weekSkills.join(', ') || 'essential elements'}.`,
      dailyTasks: [
        `Spend 1 hour on conceptual reading: Review official documentation for ${weekSkills[0] || 'core packages'}.`,
        `Spend 1.5 hours on active coding exercises: Implement practical modules using ${weekSkills[1] || 'modern scripts'}.`
      ],
      resources: [
        { type: "Documentation", name: `Official ${weekSkills[0] || 'SDK'} Guides`, link: "https://docs.microsoft.com" },
        { type: "Video", name: `FreeCodeCamp ${weekSkills[0] || 'Developer'} Bootcamp`, link: "https://youtube.com" }
      ]
    });
  }

  // Portfolio projects
  let projectIdeas = [];
  if (targetRole.includes("Stack") || targetRole.includes("Software")) {
    projectIdeas = [
      { name: "Responsive CRUD Task Management Dashboard", desc: "Build a modular web client that integrates RESTful routers, JWT session credentials, and local databases.", complexity: "Medium" },
      { name: "Real-time AI Chatbot Panel", desc: "Construct a responsive window implementing Markdown render boxes, scrolling threads, and dynamic API streaming feeds.", complexity: "High" }
    ];
  } else if (targetRole.includes("Data")) {
    projectIdeas = [
      { name: "Predictive Corporate Analytics Pipeline", desc: "Scrape and organize corporate tabular logs. Build models to forecast quarterly churn rates.", complexity: "High" },
      { name: "Interactive Telco Metrics Dashboard", desc: "Use Python and Streamlit to map demographic maps against customer segments.", complexity: "Medium" }
    ];
  } else {
    projectIdeas = [
      { name: "E-Commerce User Journey Mapping", desc: "Complete comprehensive wireframes and user testing modules addressing check-out dropouts.", complexity: "Medium" },
      { name: "Modular Multi-device Design System", desc: "Design responsive grid components, typographic scales, and HSL variables on Figma.", complexity: "High" }
    ];
  }

  return {
    targetRole,
    weeksCount: totalWeeks,
    roadmap: roadmapWeeks,
    projectIdeas,
    certifications: [
      { name: `AWS Certified ${targetRole.includes("DevOps") ? "DevOps Engineer" : "Solutions Architect"}`, link: "https://aws.amazon.com/certification/" },
      { name: `Google Professional ${targetRole.includes("Data") ? "Data Engineer" : "Cloud Developer"}`, link: "https://cloud.google.com/learn/certification" }
    ],
    practicePlatforms: [
      { name: "LeetCode Algorithms", link: "https://leetcode.com" },
      { name: "GitHub Portfolios", link: "https://github.com" }
    ]
  };
};

// 5. Interview Preparator Questions & Answers
export const INTERVIEW_QUESTIONS = {
  "HR": [
    "Tell me about yourself and your background.",
    "Describe a time you faced a difficult conflict within a team and how you resolved it.",
    "Where do you see yourself in five years, and how does this role align with your targets?",
    "Why should we hire you over other candidates for this career track?",
    "Describe a significant failure in your career, and what you learned from it."
  ],
  "Technical": {
    "Software Engineer (Full Stack)": [
      "Explain the event loop in Node.js and how asynchronous operations are handled.",
      "What is the difference between SQL databases (e.g. Postgres) and NoSQL databases (e.g. MongoDB)? When would you use each?",
      "How do you secure a RESTful API? Discuss JWT, password salting, and HTTPS.",
      "Explain React state management. Compare Context API vs Redux.",
      "What is a CI/CD pipeline, and how do tools like Docker and GitHub Actions fit into the cycle?"
    ],
    "Data Scientist": [
      "What is the difference between supervised and unsupervised machine learning? Give examples.",
      "Explain the bias-variance tradeoff and how regularization methods (L1/L2) help control it.",
      "What is an A/B test, and how do you determine if the difference in outcomes is statistically significant?",
      "Describe how you deal with highly imbalanced datasets in machine learning classifiers.",
      "Explain how a random forest algorithm operates under the hood."
    ],
    "UI/UX Designer": [
      "What is a Design System? Explain how it benefits engineering and design cooperation.",
      "How do you conduct usability tests on a low-fidelity wireframe? What telemetry do you track?",
      "Explain the difference between UX design and UI design. How do you balance aesthetics vs functionality?",
      "Walk us through your typical user research lifecycle. How do you synthesize research outputs?",
      "How do you address accessibility (WCAG compliance) in dynamic modern interfaces?"
    ],
    "DevOps Engineer": [
      "What is Infrastructure as Code (IaC)? Explain how Terraform manages system states.",
      "Explain the difference between a Docker image, a Docker container, and a volume.",
      "How do you set up highly available monitoring on a Kubernetes cluster? Discuss Prometheus and Grafana.",
      "What is Blue/Green deployment, and how does it prevent downtime during software releases?",
      "Explain how a reverse proxy like Nginx differs from a standard load balancer."
    ]
  }
};

// Evaluate interview answer dynamically
export const evaluateInterviewAnswer = (question, answerText = "") => {
  const ansLen = answerText.trim().length;
  const lowerAns = answerText.toLowerCase();

  let score = 4; // base score
  const feedback = [];
  const improvements = [];

  if (ansLen < 15) {
    score = 2;
    feedback.push("Your answer is extremely short. Standard professional answers should be detailed, descriptive, and explain concepts fully.");
    improvements.push("Elaborate further by adding concrete situational context.", "Aim for at least 3-4 comprehensive sentences.");
    return { score, feedback: feedback.join(' '), improvements };
  }

  // HR questions evaluation - STAR framework check
  const hasHRKeywords = lowerAns.includes("situation") || lowerAns.includes("task") || lowerAns.includes("action") || lowerAns.includes("result") || lowerAns.includes("project") || lowerAns.includes("managed") || lowerAns.includes("learned");
  
  // Tech keywords check
  const hasTechKeywords = lowerAns.includes("because") || lowerAns.includes("example") || lowerAns.includes("framework") || lowerAns.includes("code") || lowerAns.includes("performance") || lowerAns.includes("database") || lowerAns.includes("memory") || lowerAns.includes("optimized");

  if (ansLen > 150) {
    score += 2;
    feedback.push("Excellent explanation length! You provided a highly descriptive response.");
  } else {
    feedback.push("Decent structure, but try adding a bit more detail to fully cover the explanation.");
    improvements.push("Incorporate real-world examples or projects from your work history to substantiate claims.");
  }

  if (hasHRKeywords || hasTechKeywords) {
    score += 2;
    feedback.push("Your response utilizes strong contextual terms and links theory with action.");
  } else {
    score -= 1;
    feedback.push("The explanation feels a bit abstract.");
    improvements.push("Incorporate direct technical terminology or structure behavioral responses using the STAR method (Situation, Task, Action, Result).");
  }

  // Cap score
  score = Math.min(Math.max(score, 1), 10);

  if (score >= 8) {
    feedback.push("Strong candidate delivery demonstrating industry awareness.");
  } else if (score >= 5) {
    feedback.push("Solid foundation. Polishing verbal confidence and incorporating metrics will push this into outstanding territory.");
  } else {
    feedback.push("Struggling with detail depth. Review key textbook definitions and structural steps.");
  }

  return {
    score,
    feedback: feedback.join(' '),
    improvements: improvements.length ? improvements : ["Incorporate specific metrics (e.g. performance speed-up percentages) in your final explanations."]
  };
};

// 6. AI Chat Assistant
export const generateChatResponse = (userQuery) => {
  const query = userQuery.toLowerCase();
  
  if (query.includes("resume") || query.includes("cv")) {
    return `### 📝 Professional Resume Writing Guide

To make your resume highly compatible with modern ATS (Applicant Tracking Systems), apply these strict parameters:

1. **Avoid Text Columns & Tables**: Legacy scanning parsers read left-to-right. Multi-column templates cause layouts to merge and fail parser indexes.
2. **Prioritize Action Verbs**: Use dynamic keywords like *Architected*, *Spearheaded*, *Refactored*, and *Quantified* instead of "Responsible for...".
3. **Quantify Accomplishments**:
   - ❌ *Built dynamic frontends in React.*
   -  *Engineered 6 React-based client pages using Redux, boosting interface interactions by 35%.*
4. **Standardize Sections**: Use standard titles: \`Professional Summary\`, \`Technical Skills\`, \`Work History\`, and \`Education\`.

Would you like me to scan your resume text if you paste it here?`;
  }

  if (query.includes("interview") || query.includes("mock")) {
    return `### 🎙️ Ace Your Next Technical & HR Interview

Structuring your talking points is crucial. Follow the **STAR Method** for behavioral questions:

* **S - Situation**: Set the scene. (e.g., *"During my final semester project, our backend server collapsed under a sudden traffic burst."*)
* **T - Task**: Identify the responsibility. (*"My task was to trace the memory leak and restore live services within 4 hours."*)
* **A - Action**: What did *you* do? (*"I analyzed Docker container logs, identified a heap allocation overflow, and configured garbage collection triggers."*)
* **R - Result**: What was the outcome? (*"Services restored with memory overhead dropped by 50% and zero data loss."*)

*Try our dedicated Mock Interview module inside the Sidebar to practice interactive HR/Tech chat drills and get instant scores!*`;
  }

  if (query.includes("react") || query.includes("javascript") || query.includes("js")) {
    return `### 💻 Technical Guide: Asynchronous JavaScript & React State

Here is a quick refresher on securing asynchronous database interactions using modern **ES6 Promise chains** and Express router setups:

\`\`\`javascript
// Backend Express Controller
import User from '../models/User.js';

export const getUserTelemetry = async (req, res) => {
  try {
    const userId = req.user.id;
    // Asynchronous database lookup
    const telemetry = await User.findById(userId).select('readinessScore skills');
    
    return res.status(200).json({
      success: true,
      data: telemetry
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Telemetry parsing failure.",
      error: error.message
    });
  }
};
\`\`\`

#### Key Tips:
* **Always wrap asynchronous calls in try/catch**: Ensures your Node server never crashes on database timeouts.
* **React Hooks**: Use \`useEffect\` with cleanups to avoid memory leaks when fetching backend telemetry API data.`;
  }

  // General fallback response
  return `### 👋 Hello! I am your AI Career Counselor Coach

I can guide you across multiple modules of our platform. Here is what we can do together:

* **Resume Scoring**: Paste details here, or use our **AI Resume Analyzer** tool in the sidebar to upload documents and calculate official ATS percentages.
* **Upskilling**: Ask me how to master Python, Java, Docker, or Figma. I'll provide structured learning steps.
* **Interviews**: I can give you common interview drills, explain how to answer hard questions, or analyze your current answers.
* **Roadmaps**: Tell me your dream career (e.g., *DevOps* or *UX Design*) and I will outline your learning milestones.

What career questions can I help you resolve today?`;
};
