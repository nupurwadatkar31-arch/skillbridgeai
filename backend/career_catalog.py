"""
Domain catalog: career role benchmarks, skill keyword dictionary for PDF parsing,
starter roadmap templates, and interactive skill assessment quizzes.
"""

CAREER_ROLES = [
    {
        "id": "data-analyst",
        "title": "Data Analyst",
        "salaryRange": "$55,000 – $80,000 (Entry)",
        "demand": "High Growth",
        "shortDescription": (
            "Collect, clean, and interpret datasets to help teams make data-driven product "
            "and business decisions."
        ),
        "requiredSkills": [
            {"name": "SQL", "target": 85},
            {"name": "Python", "target": 75},
            {"name": "Data Visualization", "target": 80},
            {"name": "Statistics", "target": 75},
            {"name": "Excel & Spreadsheets", "target": 80},
            {"name": "Communication", "target": 80},
        ],
        "focusNote": "Strengthen Data Visualization (Tableau/Power BI) and Statistics to boost role readiness.",
        "responsibilities": [
            "Write SQL queries to extract and aggregate product and sales metrics.",
            "Build weekly KPI dashboards and highlight actionable trends.",
            "Partner with product and marketing teams to evaluate experiments.",
        ],
    },
    {
        "id": "python-developer",
        "title": "Python Developer",
        "salaryRange": "$65,000 – $92,000 (Entry)",
        "demand": "Steady Demand",
        "shortDescription": (
            "Build backend web services, automation scripts, and reliable APIs using Python "
            "and modern frameworks."
        ),
        "requiredSkills": [
            {"name": "Python", "target": 90},
            {"name": "APIs & Flask", "target": 80},
            {"name": "SQL", "target": 75},
            {"name": "Problem Solving", "target": 85},
            {"name": "Git & GitHub", "target": 80},
            {"name": "Communication", "target": 75},
        ],
        "focusNote": "Build REST API projects with Flask, SQLite, and unit testing to close backend gaps.",
        "responsibilities": [
            "Design clean REST endpoints and database schemas.",
            "Write maintainable, tested Python modules and automation scripts.",
            "Debug performance bottlenecks and integrate third-party services.",
        ],
    },
    {
        "id": "ml-engineer",
        "title": "Machine Learning Engineer",
        "salaryRange": "$80,000 – $115,000 (Entry)",
        "demand": "Fast Growing",
        "shortDescription": (
            "Design, train, and deploy predictive models and intelligent data pipelines into "
            "production applications."
        ),
        "requiredSkills": [
            {"name": "Python", "target": 90},
            {"name": "Machine Learning", "target": 85},
            {"name": "Statistics", "target": 85},
            {"name": "SQL", "target": 70},
            {"name": "Problem Solving", "target": 85},
            {"name": "APIs & Flask", "target": 70},
        ],
        "focusNote": "Prioritize Statistics, Scikit-Learn fundamentals, and model evaluation metrics.",
        "responsibilities": [
            "Prepare training datasets and engineer predictive features.",
            "Train, evaluate, and tune supervised and unsupervised models.",
            "Package models behind APIs for real-time or batch inference.",
        ],
    },
    {
        "id": "business-analyst",
        "title": "Business Analyst",
        "salaryRange": "$58,000 – $82,000 (Entry)",
        "demand": "High Growth",
        "shortDescription": (
            "Bridge business goals and technical teams by translating operational data into "
            "clear recommendations."
        ),
        "requiredSkills": [
            {"name": "Excel & Spreadsheets", "target": 85},
            {"name": "Communication", "target": 90},
            {"name": "Business Strategy", "target": 80},
            {"name": "SQL", "target": 75},
            {"name": "Data Visualization", "target": 75},
            {"name": "Problem Solving", "target": 80},
        ],
        "focusNote": "Practice stakeholder case studies and executive dashboard storytelling.",
        "responsibilities": [
            "Gather business requirements and document clear acceptance criteria.",
            "Analyze operational workflows to identify cost or conversion bottlenecks.",
            "Present concise insights and ROI estimates to leadership.",
        ],
    },
]

# Keywords used by the PDF Resume Analyzer to detect skills cleanly and deterministically
SKILL_KEYWORDS = {
    "Python": ["python", "pandas", "numpy", "django", "fastapi"],
    "SQL": ["sql", "sqlite", "mysql", "postgresql", "postgres", "rdbms", "queries"],
    "Data Visualization": ["tableau", "power bi", "powerbi", "matplotlib", "seaborn", "chart.js", "visualization"],
    "Statistics": ["statistics", "probability", "hypothesis", "regression", "a/b testing", "anova"],
    "Excel & Spreadsheets": ["excel", "spreadsheet", "pivot table", "vlookup", "google sheets"],
    "Communication": ["communication", "presentation", "stakeholder", "storytelling", "leadership", "mentored"],
    "Problem Solving": ["problem solving", "problem-solving", "algorithms", "data structures", "analytical", "debugging"],
    "Git & GitHub": ["git", "github", "version control", "pull request"],
    "APIs & Flask": ["flask", "rest api", "restful", "api", "endpoints", "json", "backend"],
    "Machine Learning": ["machine learning", "scikit-learn", "sklearn", "tensorflow", "pytorch", "classification"],
    "Business Strategy": ["business analysis", "requirements", "kpi", "roi", "roadmap", "product metrics"],
    "React & JavaScript": ["react", "javascript", "html", "css", "frontend", "vite"],
}

STARTER_SKILLS = [
    ("Python", "Intermediate", 74),
    ("SQL", "Intermediate", 68),
    ("Excel & Spreadsheets", "Intermediate", 72),
    ("Communication", "Strong", 80),
    ("Problem Solving", "Intermediate", 70),
    ("Git & GitHub", "Beginner", 55),
]

ROLE_ROADMAPS = {
    "Data Analyst": [
        ("Week 1", "SQL Mastery & Data Querying", "SQL", "Practice INNER, LEFT, and SELF JOIN queries on 3 tables", "Mode SQL Tutorial — Intermediate Joins", "2.5 hrs", 1),
        ("Week 1", "SQL Mastery & Data Querying", "SQL", "Master GROUP BY, HAVING, and Window Functions", "SQLBolt Interactive Exercises", "3 hrs", 1),
        ("Week 2", "Applied Statistics for Analysts", "Statistics", "Review descriptive statistics, distributions, and outliers", "Khan Academy — Statistics & Probability", "3 hrs", 0),
        ("Week 2", "Applied Statistics for Analysts", "Statistics", "Learn A/B testing basics: p-values and confidence intervals", "StatQuest — Hypothesis Testing Intro", "2.5 hrs", 0),
        ("Week 3", "Data Visualization & Storytelling", "Data Visualization", "Build a 3-chart sales KPI dashboard using CSV data", "Power BI / Tableau Public Starter Guide", "4 hrs", 0),
        ("Week 3", "Data Visualization & Storytelling", "Data Visualization", "Write a 1-page executive summary explaining chart insights", "Storytelling with Data Checklist", "1.5 hrs", 0),
        ("Week 4", "Portfolio Capstone & Resume Polish", "Portfolio Readiness", "Publish your SQL + Python case study with a clean README", "GitHub Portfolio Template Guide", "3 hrs", 0),
        ("Week 4", "Portfolio Capstone & Resume Polish", "Portfolio Readiness", "Quantify project outcomes with clear metrics on your resume", "Resume Impact Checklist", "1.5 hrs", 0),
    ],
    "Python Developer": [
        ("Week 1", "Pythonic Code & Data Structures", "Python", "Master list/dict comprehensions, decorators, and error handling", "Real Python — Core Python Patterns", "3 hrs", 0),
        ("Week 1", "Pythonic Code & Data Structures", "Python", "Solve 10 medium algorithmic problems using dicts and sets", "NeetCode / LeetCode Easy-Medium Set", "3 hrs", 0),
        ("Week 2", "REST APIs with Flask & SQLite", "APIs & Flask", "Build CRUD endpoints with Flask blueprints and JSON validation", "Flask Official Tutorial", "3.5 hrs", 0),
        ("Week 2", "REST APIs with Flask & SQLite", "APIs & Flask", "Connect SQLite with parameterized queries and unit tests", "Python unittest + Flask Test Client Guide", "2.5 hrs", 0),
        ("Week 3", "SQL Optimization & Git Workflows", "Git & GitHub", "Practice feature branches, pull requests, and clean commits", "GitHub Flow Interactive Guide", "2 hrs", 0),
        ("Week 3", "SQL Optimization & Git Workflows", "SQL", "Design normalized relational tables with foreign keys", "SQLite Schema Design Basics", "2.5 hrs", 0),
        ("Week 4", "Backend Capstone & Deployment", "Portfolio Readiness", "Deploy a documented Flask REST API with README & Postman collection", "Render / Railway Flask Deployment Guide", "4 hrs", 0),
        ("Week 4", "Backend Capstone & Resume Polish", "Portfolio Readiness", "Add API latency/test coverage metrics to your resume bullets", "Backend Resume Checklist", "1.5 hrs", 0),
    ],
    "Machine Learning Engineer": [
        ("Week 1", "NumPy, Pandas & Feature Engineering", "Python", "Clean missing values, encode categories, and scale features", "Kaggle Feature Engineering Mini-Course", "3 hrs", 0),
        ("Week 1", "Probability & Linear Algebra Refresh", "Statistics", "Review distributions, variance, bias-variance tradeoff", "StatQuest — ML Fundamentals", "3 hrs", 0),
        ("Week 2", "Supervised ML with Scikit-Learn", "Machine Learning", "Train regression and classification pipelines with cross-validation", "Scikit-Learn User Guide — Pipelines", "4 hrs", 0),
        ("Week 2", "Model Evaluation & Tuning", "Machine Learning", "Compare precision, recall, F1, and ROC-AUC on imbalanced data", "Google ML Crash Course — Metrics", "2.5 hrs", 0),
        ("Week 3", "Data Extraction & Model Serving", "APIs & Flask", "Wrap a trained Scikit-Learn model behind a Flask /predict endpoint", "Flask ML Inference Starter Pattern", "3.5 hrs", 0),
        ("Week 3", "Analytical SQL for Feature Stores", "SQL", "Write feature aggregation queries with GROUP BY and window functions", "Mode SQL — Analytical Queries", "2.5 hrs", 0),
        ("Week 4", "End-to-End ML Capstone", "Portfolio Readiness", "Publish notebook + reproducible training script + API on GitHub", "MLOps Beginner Repo Template", "4 hrs", 0),
        ("Week 4", "ML Interview & Resume Prep", "Portfolio Readiness", "Document model metrics and baseline comparisons clearly", "ML Portfolio Checklist", "1.5 hrs", 0),
    ],
    "Business Analyst": [
        ("Week 1", "Excel Modeling & KPI Foundations", "Excel & Spreadsheets", "Build pivot tables, XLOOKUP models, and cohort summaries", "ExcelIsFun Business Analytics Playlist", "3 hrs", 0),
        ("Week 1", "Business Metrics & Strategy", "Business Strategy", "Define North Star metrics, conversion funnels, and ROI trees", "Product & Business Metrics Guide", "2.5 hrs", 0),
        ("Week 2", "SQL for Business Reporting", "SQL", "Query customer retention, revenue, and churn cohorts in SQL", "SQLZoo / Mode Business Case Studies", "3 hrs", 0),
        ("Week 2", "Requirements & Process Mapping", "Business Strategy", "Write clear user stories and acceptance criteria for a sample app", "BABOK Starter Templates", "2 hrs", 0),
        ("Week 3", "Executive Dashboards & Storytelling", "Data Visualization", "Create a clean executive KPI dashboard with clear annotations", "Tableau Public Business Dashboard Guide", "3.5 hrs", 0),
        ("Week 3", "Stakeholder Presentations", "Communication", "Practice a 3-minute insight pitch with recommendation slides", "Pyramid Principle Communication Guide", "2 hrs", 0),
        ("Week 4", "Business Case Capstone", "Portfolio Readiness", "Write a 2-page case study identifying a funnel bottleneck & ROI", "BA Case Study Portfolio Template", "3.5 hrs", 0),
        ("Week 4", "Behavioral & Case Interview Prep", "Communication", "Prepare 5 STAR stories linking analysis to business outcomes", "Business Analyst Interview Prep", "1.5 hrs", 0),
    ],
}

STARTER_ROADMAP = ROLE_ROADMAPS["Data Analyst"]

ASSESSMENT_BANK = [
    {
        "id": "assess-python",
        "title": "Python Programming Foundations",
        "skillName": "Python",
        "category": "Technical",
        "duration": "10 mins",
        "difficulty": "Beginner–Intermediate",
        "description": "Evaluates data structures, loops, functions, and basic Pandas data manipulation.",
        "questions": [
            {
                "id": "py-1",
                "prompt": "Which Python data structure stores unique items and supports fast membership checks?",
                "options": ["list", "set", "tuple", "string"],
                "answerIndex": 1,
                "explanation": "A Python `set` automatically deduplicates values and uses hashing for O(1) average-time `in` lookups.",
            },
            {
                "id": "py-2",
                "prompt": "What is the output of len({'a': 1, 'b': 2, 'c': 3}) in Python?",
                "options": ["2", "3", "6", "Error"],
                "answerIndex": 1,
                "explanation": "`len()` on a dictionary returns the number of key-value pairs, which is 3.",
            },
            {
                "id": "py-3",
                "prompt": "Which keyword is used to define a reusable function in Python?",
                "options": ["func", "define", "def", "lambda"],
                "answerIndex": 2,
                "explanation": "Standard named functions in Python are declared with the `def` keyword.",
            },
            {
                "id": "py-4",
                "prompt": "In Pandas, which method returns the first 5 rows of a DataFrame?",
                "options": ["df.top()", "df.head()", "df.first()", "df.preview()"],
                "answerIndex": 1,
                "explanation": "`df.head()` defaults to showing the first 5 rows of a Pandas DataFrame.",
            },
        ],
    },
    {
        "id": "assess-sql",
        "title": "SQL & Relational Queries",
        "skillName": "SQL",
        "category": "Data",
        "duration": "10 mins",
        "difficulty": "Intermediate",
        "description": "Tests SELECT queries, JOINs, GROUP BY aggregations, and filtering with HAVING.",
        "questions": [
            {
                "id": "sql-1",
                "prompt": "Which clause filters grouped rows AFTER aggregation (e.g., COUNT(*) > 5)?",
                "options": ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
                "answerIndex": 1,
                "explanation": "`WHERE` filters individual rows before grouping, whereas `HAVING` filters groups created by `GROUP BY`.",
            },
            {
                "id": "sql-2",
                "prompt": "Which JOIN keeps all rows from the left table even if there is no match in the right table?",
                "options": ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
                "answerIndex": 1,
                "explanation": "`LEFT JOIN` preserves every row from the left table and fills unmatched right columns with NULL.",
            },
            {
                "id": "sql-3",
                "prompt": "Which SQL function returns the number of rows in a group?",
                "options": ["SUM()", "TOTAL()", "COUNT()", "LEN()"],
                "answerIndex": 2,
                "explanation": "`COUNT()` counts rows or non-null values within each group.",
            },
            {
                "id": "sql-4",
                "prompt": "Which keyword sorts SQL query results in descending order?",
                "options": ["SORT DESC", "ORDER BY col DESC", "GROUP BY DESC", "FILTER DESC"],
                "answerIndex": 1,
                "explanation": "`ORDER BY column_name DESC` sorts results from highest to lowest.",
            },
        ],
    },
    {
        "id": "assess-comm",
        "title": "Workplace Communication & Storytelling",
        "skillName": "Communication",
        "category": "Soft Skills",
        "duration": "8 mins",
        "difficulty": "All Levels",
        "description": "Checks clarity in presenting technical findings, stakeholder updates, and structured writing.",
        "questions": [
            {
                "id": "comm-1",
                "prompt": "When presenting an analysis to a non-technical manager, what should come first?",
                "options": [
                    "Raw SQL table schemas",
                    "The key takeaway and business impact",
                    "Every data-cleaning edge case",
                    "Library version numbers",
                ],
                "answerIndex": 1,
                "explanation": "Leading with the decision-relevant takeaway helps stakeholders immediately understand why the findings matter.",
            },
            {
                "id": "comm-2",
                "prompt": "Which chart type best shows a metric trend across 12 consecutive months?",
                "options": ["Pie chart", "Line chart", "Scatter plot", "Stacked radar"],
                "answerIndex": 1,
                "explanation": "Line charts make continuous time-series trends and slope changes easy to read.",
            },
            {
                "id": "comm-3",
                "prompt": "What makes a resume project bullet point stand out to recruiters?",
                "options": [
                    "Listing only tool names",
                    "Action verb + what you built + measurable result",
                    "Using vague phrases like 'helped with team'",
                    "Writing a 6-line paragraph",
                ],
                "answerIndex": 1,
                "explanation": "Quantified impact paired with clear action verbs proves what you accomplished and how it mattered.",
            },
        ],
    },
    {
        "id": "assess-problem",
        "title": "Analytical Problem-Solving",
        "skillName": "Problem Solving",
        "category": "Aptitude",
        "duration": "10 mins",
        "difficulty": "Intermediate",
        "description": "Measures structured root-cause thinking, estimation, and logical edge-case detection.",
        "questions": [
            {
                "id": "prob-1",
                "prompt": "Daily signups stay flat while active users drop 20% overnight. What is the best first check?",
                "options": [
                    "Change the app logo color",
                    "Check analytics tracking, login errors, or a recent release by platform",
                    "Delete older user accounts",
                    "Ignore it for a month",
                ],
                "answerIndex": 1,
                "explanation": "Sudden overnight drops usually point to instrumentation bugs, outages, or a broken client release.",
            },
            {
                "id": "prob-2",
                "prompt": "Before calculating an average customer order value, why should you inspect outliers?",
                "options": [
                    "Outliers can skew the mean far above the typical customer order",
                    "Outliers always mean the database crashed",
                    "Medians cannot be computed on numbers",
                    "Bar charts forbid outliers",
                ],
                "answerIndex": 0,
                "explanation": "The arithmetic mean is sensitive to extreme values; checking outliers prevents misleading averages.",
            },
            {
                "id": "prob-3",
                "prompt": "A script takes 20 minutes on 1M rows. What is the most systematic way to speed it up?",
                "options": [
                    "Guess and rewrite random lines",
                    "Profile where the time is spent first, then optimize the bottleneck",
                    "Add more print statements",
                    "Run it twice in parallel without checking locks",
                ],
                "answerIndex": 1,
                "explanation": "Profiling identifies the actual hot path so optimization effort isn't wasted on fast code.",
            },
        ],
    },
    {
        "id": "assess-viz",
        "title": "Data Visualization & Dashboards",
        "skillName": "Data Visualization",
        "category": "Data",
        "duration": "8 mins",
        "difficulty": "Beginner",
        "description": "Covers KPI selection, dashboard hierarchy, color contrast, and accurate chart axes.",
        "questions": [
            {
                "id": "viz-1",
                "prompt": "Why should bar charts normally start their numeric axis at zero?",
                "options": [
                    "To make bars look taller",
                    "So bar lengths accurately represent proportional differences",
                    "Because browsers require zero",
                    "To hide negative numbers",
                ],
                "answerIndex": 1,
                "explanation": "Readers judge bar charts by length; a truncated axis exaggerates small differences.",
            },
            {
                "id": "viz-2",
                "prompt": "Which chart is ideal for comparing proficiency across 5–6 skills against a target?",
                "options": ["Grouped bar chart", "Word cloud", "Donut with 12 slices", "Single KPI card"],
                "answerIndex": 0,
                "explanation": "Grouped bar charts allow direct side-by-side comparison of actual vs. target values.",
            },
            {
                "id": "viz-3",
                "prompt": "What helps a dashboard stay scannable for busy readers?",
                "options": [
                    "Using 10 bright rainbow colors",
                    "Clear hierarchy, concise titles, and consistent color meaning",
                    "Removing all axis labels",
                    "Packing 20 charts onto one screen",
                ],
                "answerIndex": 1,
                "explanation": "Visual hierarchy and restrained, meaningful colors reduce cognitive load.",
            },
        ],
    },
    {
        "id": "assess-git",
        "title": "Git & Team Collaboration",
        "skillName": "Git & GitHub",
        "category": "Technical",
        "duration": "8 mins",
        "difficulty": "Beginner",
        "description": "Assesses branching, pull requests, resolving merge conflicts, and clean commit habits.",
        "questions": [
            {
                "id": "git-1",
                "prompt": "Which command creates a new branch and switches to it immediately?",
                "options": ["git branch new-feature", "git checkout -b new-feature", "git merge new-feature", "git init"],
                "answerIndex": 1,
                "explanation": "`git checkout -b <name>` (or `git switch -c <name>`) creates and checks out the branch in one step.",
            },
            {
                "id": "git-2",
                "prompt": "What does `git status` show you?",
                "options": [
                    "Your internet speed",
                    "Modified, staged, and untracked files in your working tree",
                    "All GitHub issues",
                    "Python package versions",
                ],
                "answerIndex": 1,
                "explanation": "`git status` summarizes the current branch and which files are staged, modified, or untracked.",
            },
            {
                "id": "git-3",
                "prompt": "Why do teams use pull requests before merging into main?",
                "options": [
                    "To slow down commits",
                    "To review code quality, run tests, and catch bugs early",
                    "To delete old branches automatically",
                    "To bypass Git history",
                ],
                "answerIndex": 1,
                "explanation": "Pull requests enable peer code review and CI checks before changes reach the main branch.",
            },
        ],
    },
]
