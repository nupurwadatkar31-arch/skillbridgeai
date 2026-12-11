// Sample student, career, roadmap, assessment, and progress data for Phase 1.
// In Phase 2, these static records will be replaced by Python Flask + SQLite API calls.

export const sampleStudent = {
  fullName: 'Aarav Sharma',
  initials: 'AS',
  email: 'aarav.sharma@student.edu',
  educationLevel: 'Bachelor of Technology (B.Tech)',
  major: 'Computer Science & Engineering',
  graduationYear: '2026',
  collegeName: 'National Institute of Technology',
  location: 'Bengaluru, India',
  targetRole: 'Data Analyst',
  bio: 'Final-year Computer Science student passionate about turning messy datasets into clear business insights using Python and SQL.',
  careerInterests: ['Data Analytics', 'Business Intelligence', 'Python Automation', 'Product Metrics'],
  currentSkills: [
    { name: 'Python', level: 'Intermediate', score: 78 },
    { name: 'SQL', level: 'Intermediate', score: 72 },
    { name: 'Excel & Spreadsheets', level: 'Intermediate', score: 75 },
    { name: 'Communication', level: 'Strong', score: 82 },
    { name: 'Problem Solving', level: 'Intermediate', score: 74 },
    { name: 'Git & GitHub', level: 'Beginner', score: 58 },
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Student Placement Insights Dashboard',
      role: 'Data Analysis Project',
      period: 'Jan 2026 – Mar 2026',
      summary: 'Cleaned and analyzed 1,200+ campus placement records with Pandas and built summary visualizations.',
      tools: ['Python', 'Pandas', 'Excel'],
    },
    {
      id: 'proj-2',
      title: 'E-Commerce Sales SQL Case Study',
      role: 'Academic Capstone',
      period: 'Oct 2025 – Dec 2025',
      summary: 'Wrote analytical SQL queries using joins, CTEs, and window functions to track monthly customer retention.',
      tools: ['SQL', 'SQLite'],
    },
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Data Science Club Coordinator',
      organization: 'Campus Tech Society',
      period: 'Aug 2025 – Present',
      summary: 'Organized weekly beginner-friendly Python & SQL workshops for 60+ sophomore students.',
    },
  ],
};

export const dashboardOverview = {
  careerReadinessScore: 72,
  currentSkillCount: 6,
  completedLearningGoals: 8,
  totalLearningGoals: 12,
  overallLearningProgress: 67,
  recommendedRole: 'Data Analyst',
  recentActivity: [
    {
      id: 'act-1',
      title: 'Completed SQL Joins & Subqueries module',
      time: '2 hours ago',
      category: 'Learning Roadmap',
    },
    {
      id: 'act-2',
      title: 'Updated target career role to Data Analyst',
      time: 'Yesterday',
      category: 'Career Goal',
    },
    {
      id: 'act-3',
      title: 'Reviewed Python Basics self-assessment checklist',
      time: '3 days ago',
      category: 'Skill Assessment',
    },
    {
      id: 'act-4',
      title: 'Added E-Commerce Sales SQL Case Study to profile',
      time: 'Last week',
      category: 'My Profile',
    },
  ],
};

export const skillAssessments = [
  {
    id: 'assess-python',
    title: 'Python Programming Foundations',
    category: 'Technical',
    duration: '15 mins',
    questions: 12,
    difficulty: 'Beginner–Intermediate',
    description: 'Evaluates data structures, loops, functions, and basic Pandas data manipulation.',
    sampleQuestions: [
      'Which Python data structure preserves insertion order and allows O(1) key lookup?',
      'How do you filter rows in a Pandas DataFrame where column "score" is above 80?',
    ],
  },
  {
    id: 'assess-sql',
    title: 'SQL & Relational Queries',
    category: 'Data',
    duration: '20 mins',
    questions: 15,
    difficulty: 'Intermediate',
    description: 'Tests SELECT queries, INNER/LEFT JOINs, GROUP BY aggregations, and filtering with HAVING.',
    sampleQuestions: [
      'What is the difference between WHERE and HAVING clauses in SQL?',
      'When would you choose a LEFT JOIN instead of an INNER JOIN?',
    ],
  },
  {
    id: 'assess-comm',
    title: 'Workplace Communication & Storytelling',
    category: 'Soft Skills',
    duration: '10 mins',
    questions: 10,
    difficulty: 'All Levels',
    description: 'Checks clarity in presenting technical findings, stakeholder updates, and structured writing.',
    sampleQuestions: [
      'How do you summarize a complex metric drop for a non-technical stakeholder?',
      'Which chart type best communicates a trend over 12 consecutive months?',
    ],
  },
  {
    id: 'assess-problem',
    title: 'Analytical Problem-Solving',
    category: 'Aptitude',
    duration: '20 mins',
    questions: 14,
    difficulty: 'Intermediate',
    description: 'Measures structured root-cause thinking, estimation, and logical edge-case detection.',
    sampleQuestions: [
      'If website signups stay flat while active users drop by 15%, what metrics do you inspect first?',
      'How do you validate whether a spike in daily orders is seasonal or a tracking bug?',
    ],
  },
  {
    id: 'assess-viz',
    title: 'Data Visualization & Dashboards',
    category: 'Data',
    duration: '15 mins',
    questions: 10,
    difficulty: 'Beginner',
    description: 'Covers KPI selection, dashboard hierarchy, color contrast, and avoiding misleading axes.',
    sampleQuestions: [
      'Why should bar charts typically start their value axis at zero?',
      'How many primary KPIs should sit at the top of an executive summary view?',
    ],
  },
  {
    id: 'assess-git',
    title: 'Git & Team Collaboration',
    category: 'Technical',
    duration: '12 mins',
    questions: 10,
    difficulty: 'Beginner',
    description: 'Assesses branching, pull requests, resolving merge conflicts, and clean commit habits.',
    sampleQuestions: [
      'What is the difference between git fetch and git pull?',
      'Why is creating a feature branch recommended before making changes?',
    ],
  },
];

// Student's current proficiency (0-100) for Skill Gap comparison charts
export const studentSkillScores = {
  Python: 78,
  SQL: 72,
  'Data Visualization': 48,
  Statistics: 52,
  'Excel & Spreadsheets': 75,
  Communication: 82,
  'Problem Solving': 74,
  'Machine Learning': 35,
  'APIs & Flask': 42,
  'Business Strategy': 55,
};

export const careerRoles = [
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    matchPercentage: 76,
    salaryRange: '$55,000 – $80,000 (Entry)',
    demand: 'High Growth',
    shortDescription:
      'Collect, clean, and interpret datasets to help teams make data-driven product and business decisions.',
    requiredSkills: [
      { name: 'SQL', target: 85 },
      { name: 'Python', target: 75 },
      { name: 'Data Visualization', target: 80 },
      { name: 'Statistics', target: 75 },
      { name: 'Excel & Spreadsheets', target: 80 },
      { name: 'Communication', target: 80 },
    ],
    focusNote: 'Strengthen Data Visualization (Tableau/Power BI) and Statistics to reach 85%+ readiness.',
    responsibilities: [
      'Write SQL queries to extract and aggregate product and sales metrics.',
      'Build weekly KPI dashboards and highlight actionable trends.',
      'Partner with product and marketing teams to evaluate experiments.',
    ],
  },
  {
    id: 'python-developer',
    title: 'Python Developer',
    matchPercentage: 68,
    salaryRange: '$65,000 – $92,000 (Entry)',
    demand: 'Steady Demand',
    shortDescription:
      'Build backend web services, automation scripts, and reliable APIs using Python and modern frameworks.',
    requiredSkills: [
      { name: 'Python', target: 90 },
      { name: 'APIs & Flask', target: 80 },
      { name: 'SQL', target: 75 },
      { name: 'Problem Solving', target: 85 },
      { name: 'Communication', target: 75 },
    ],
    focusNote: 'Build 2 REST API projects with Flask and unit testing to close backend gaps.',
    responsibilities: [
      'Design clean REST endpoints and database schemas.',
      'Write maintainable, tested Python modules and automation scripts.',
      'Debug performance bottlenecks and integrate third-party services.',
    ],
  },
  {
    id: 'ml-engineer',
    title: 'Machine Learning Engineer',
    matchPercentage: 54,
    salaryRange: '$80,000 – $115,000 (Entry)',
    demand: 'Fast Growing',
    shortDescription:
      'Design, train, and deploy predictive models and intelligent data pipelines into production apps.',
    requiredSkills: [
      { name: 'Python', target: 90 },
      { name: 'Machine Learning', target: 85 },
      { name: 'Statistics', target: 85 },
      { name: 'SQL', target: 70 },
      { name: 'Problem Solving', target: 85 },
      { name: 'APIs & Flask', target: 70 },
    ],
    focusNote: 'Prioritize Statistics, Scikit-Learn fundamentals, and model evaluation metrics.',
    responsibilities: [
      'Prepare training datasets and engineer predictive features.',
      'Train, evaluate, and tune supervised and unsupervised models.',
      'Package models behind APIs for real-time or batch inference.',
    ],
  },
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    matchPercentage: 74,
    salaryRange: '$58,000 – $82,000 (Entry)',
    demand: 'High Growth',
    shortDescription:
      'Bridge business goals and technical teams by translating operational data into clear recommendations.',
    requiredSkills: [
      { name: 'Excel & Spreadsheets', target: 85 },
      { name: 'Communication', target: 90 },
      { name: 'Business Strategy', target: 80 },
      { name: 'SQL', target: 75 },
      { name: 'Data Visualization', target: 75 },
      { name: 'Problem Solving', target: 80 },
    ],
    focusNote: 'Practice stakeholder case studies and executive dashboard storytelling.',
    responsibilities: [
      'Gather business requirements and document clear acceptance criteria.',
      'Analyze operational workflows to identify cost or conversion bottlenecks.',
      'Present concise insights and ROI estimates to leadership.',
    ],
  },
];

export const initialRoadmapWeeks = [
  {
    week: 'Week 1',
    theme: 'SQL Mastery & Data Querying',
    prioritySkill: 'SQL',
    milestones: [
      {
        id: 'rm-1',
        title: 'Practice INNER, LEFT, and SELF JOIN queries on 3 sample tables',
        resource: 'Mode SQL Tutorial — Intermediate Joins',
        duration: '2.5 hrs',
        completed: true,
      },
      {
        id: 'rm-2',
        title: 'Master GROUP BY, HAVING, and Window Functions (ROW_NUMBER, RANK)',
        resource: 'SQLBolt Interactive Exercises',
        duration: '3 hrs',
        completed: true,
      },
    ],
  },
  {
    week: 'Week 2',
    theme: 'Applied Statistics for Analysts',
    prioritySkill: 'Statistics',
    milestones: [
      {
        id: 'rm-3',
        title: 'Review descriptive statistics, distributions, and outlier handling',
        resource: 'Khan Academy — Statistics & Probability',
        duration: '3 hrs',
        completed: true,
      },
      {
        id: 'rm-4',
        title: 'Learn A/B testing basics: p-values, confidence intervals, sample size',
        resource: 'StatQuest — Hypothesis Testing Intro',
        duration: '2.5 hrs',
        completed: false,
      },
    ],
  },
  {
    week: 'Week 3',
    theme: 'Data Visualization & Storytelling',
    prioritySkill: 'Data Visualization',
    milestones: [
      {
        id: 'rm-5',
        title: 'Build a 3-chart sales KPI dashboard using sample CSV data',
        resource: 'Power BI / Tableau Public Starter Guide',
        duration: '4 hrs',
        completed: false,
      },
      {
        id: 'rm-6',
        title: 'Write a 1-page executive summary explaining chart insights',
        resource: 'Storytelling with Data Checklist',
        duration: '1.5 hrs',
        completed: false,
      },
    ],
  },
  {
    week: 'Week 4',
    theme: 'Portfolio Capstone & Resume Polish',
    prioritySkill: 'Portfolio Readiness',
    milestones: [
      {
        id: 'rm-7',
        title: 'Publish your SQL + Python case study with clean README on GitHub',
        resource: 'GitHub Portfolio Template Guide',
        duration: '3 hrs',
        completed: false,
      },
      {
        id: 'rm-8',
        title: 'Quantify project outcomes with clear metrics on your resume',
        resource: 'SkillGap Resume Checklist (Phase 2 Analyzer prep)',
        duration: '1.5 hrs',
        completed: false,
      },
    ],
  },
];

export const progressData = {
  weeklyHours: [
    { week: 'Week 1', hours: 5.5 },
    { week: 'Week 2', hours: 7.0 },
    { week: 'Week 3', hours: 6.5 },
    { week: 'Week 4', hours: 8.5 },
    { week: 'Week 5', hours: 9.0 },
    { week: 'Week 6', hours: 10.5 },
  ],
  completedSkills: [
    { name: 'Python Fundamentals', completedOn: 'Feb 12, 2026', badge: 'Core' },
    { name: 'SQL Select & Joins', completedOn: 'Feb 25, 2026', badge: 'Data' },
    { name: 'Spreadsheet Pivot Tables', completedOn: 'Mar 04, 2026', badge: 'Analytics' },
    { name: 'Structured Communication', completedOn: 'Mar 11, 2026', badge: 'Soft Skill' },
  ],
  pendingSkills: [
    { name: 'Hypothesis & A/B Testing', priority: 'High', eta: 'Week 2' },
    { name: 'Interactive BI Dashboards', priority: 'High', eta: 'Week 3' },
    { name: 'Flask REST API Basics', priority: 'Medium', eta: 'Week 5' },
    { name: 'Git Branching Workflows', priority: 'Low', eta: 'Week 4' },
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'SQL Query Explorer',
      detail: 'Completed 100% of Week 1 SQL milestones on schedule.',
      date: 'Mar 14, 2026',
    },
    {
      id: 'ach-2',
      title: '6-Week Study Streak',
      detail: 'Logged consistent weekly upskilling hours for 6 straight weeks.',
      date: 'Mar 10, 2026',
    },
    {
      id: 'ach-3',
      title: 'Portfolio Builder',
      detail: 'Added 2 documented technical projects to student profile.',
      date: 'Feb 28, 2026',
    },
  ],
};

export const assistantSuggestions = [
  'Which career is suitable for me?',
  'What skills should I learn next?',
  'How do I prepare for a Data Analyst role?',
  'What should I improve before uploading my resume?',
];

export const assistantDemoResponses = {
  'Which career is suitable for me?':
    'Based on your sample profile (Python 78%, SQL 72%, Communication 82%), **Data Analyst (76% match)** and **Business Analyst (74% match)** are your strongest fits right now. Python Developer is also a close option once you add API/Flask practice.',
  'What skills should I learn next?':
    'Your highest-impact next skills are **Data Visualization** (currently 48% vs. 80% target) and **Applied Statistics** (52% vs. 75% target). Completing Weeks 2 and 3 of your Learning Roadmap directly covers both.',
  'How do I prepare for a Data Analyst role?':
    'Focus on three pillars: (1) write timed SQL queries using JOINs and window functions, (2) build one clean dashboard project with a real CSV dataset, and (3) explain business impact clearly using numbers in your project summaries.',
  'What should I improve before uploading my resume?':
    'Make sure your projects include measurable outcomes (for example, "Analyzed 1,200+ placement records") and list core tools like Python, SQL, and Excel clearly. Automated PDF resume parsing will be enabled in Phase 2.',
};
