/* src/data/certifications.js — the "Certifications & training" section.
   One record per course. To add a course, copy a record and fill it in.

   Fields
     id           unique slug
     name         course name as it appears on the certificate
     provider     who made the course (university, company)
     platform     where it was taken: "Coursera", "Metrix Learning", "Broadway Infosys"…
     instructor   optional
     status       "completed" or "in-progress"
     date         "YYYY-MM" — completion month (in progress: latest finished part).
                  Leave "" if unknown; undated courses sort last.
     duration     optional, e.g. "135 hours · May–Aug 2026"
     progress     optional { done, total } for multi-course programs
     verifyUrl    public certificate link — "" hides the "Verify" button
     syllabusUrl  official course page — "" hides the "Syllabus" button
     topics       short list of what the course covered
     parts        optional sub-courses, each { name, date, verifyUrl }

   Rule: only real links. Never guess a URL — leave it "" until you have it. */

export const COURSES = [
  {
    id: "google-data-analytics",
    name: "Google Data Analytics Professional Certificate",
    provider: "Google",
    platform: "Coursera",
    status: "in-progress",
    date: "2024-07",
    progress: { done: 6, total: 9 },
    verifyUrl: "",
    syllabusUrl: "https://www.coursera.org/professional-certificates/google-data-analytics",
    topics: ["Data cleaning", "SQL", "Spreadsheets", "Tableau", "Data visualization"],
    parts: [
      { name: "Share Data Through the Art of Visualization", date: "2024-07", verifyUrl: "https://coursera.org/verify/Q3X33DJNAPF5" },
      { name: "Analyze Data to Answer Questions", date: "2023-07", verifyUrl: "https://coursera.org/verify/FWW5YD3KRGGN" },
      { name: "Process Data from Dirty to Clean", date: "2023-06", verifyUrl: "https://coursera.org/verify/FHWS68LTF9PD" },
      { name: "Prepare Data for Exploration", date: "2023-06", verifyUrl: "https://coursera.org/verify/E5K9V4XED72M" },
      { name: "Ask Questions to Make Data-Driven Decisions", date: "2023-05", verifyUrl: "https://coursera.org/verify/E5GVZM2NBSJL" },
      { name: "Foundations: Data, Data, Everywhere", date: "2023-04", verifyUrl: "https://coursera.org/verify/3K9MUNSMKTL6" },
    ],
  },
  {
    id: "broadway-advanced-data-analysis",
    name: "Advanced Data Analysis with Python",
    provider: "Broadway Infosys, Kathmandu",
    platform: "Broadway Infosys",
    status: "completed",
    date: "2026-08",
    duration: "135 hours · May–Aug 2026",
    verifyUrl: "/cert-broadway-advanced-data-analysis.pdf",
    syllabusUrl: "https://broadwayinfosys.com/advanced-data-analysis-with-python",
    topics: ["Python", "NumPy & Pandas", "SQL", "Statistics", "EDA", "Power BI"],
  },
  {
    id: "python-for-everybody",
    name: "Python for Everybody Specialization",
    provider: "University of Michigan",
    platform: "Coursera",
    instructor: "Dr. Charles Severance",
    status: "completed",
    date: "2020-12",
    verifyUrl: "https://coursera.org/verify/specialization/V8DVHVZAA3ZE",
    syllabusUrl: "https://www.coursera.org/specializations/python",
    topics: ["Python", "Data structures", "Web data (JSON, XML)", "SQL databases", "Data visualization"],
    parts: [
      { name: "Capstone: Retrieving, Processing, and Visualizing Data with Python", date: "2020-12", verifyUrl: "https://www.coursera.org/account/accomplishments/certificate/RKSMUAX6RJUD" },
      { name: "Using Databases with Python", date: "2020-12", verifyUrl: "https://www.coursera.org/account/accomplishments/certificate/8R3CH745G5D8" },
      { name: "Using Python to Access Web Data", date: "2020-11", verifyUrl: "https://www.coursera.org/account/accomplishments/certificate/J29CGR6XDGNF" },
      { name: "Python Data Structures", date: "2020-10", verifyUrl: "https://www.coursera.org/account/accomplishments/certificate/5WMX6GTL4Q5T" },
      { name: "Programming for Everybody (Getting Started with Python)", date: "2020-08", verifyUrl: "https://www.coursera.org/account/accomplishments/certificate/TKFXQDZ5PNK7" },
    ],
  },
  {
    id: "business-analysis-spreadsheets",
    name: "Introduction to Business Analysis Using Spreadsheets: Basics",
    provider: "Coursera Project Network",
    platform: "Coursera",
    instructor: "Omnya Khaled",
    status: "completed",
    date: "2023-07",
    verifyUrl: "https://www.coursera.org/account/accomplishments/verify/LXX9PXMFLGLX",
    syllabusUrl: "https://www.coursera.org/projects/business-analysis-using-spreadsheets",
    topics: ["Google Sheets", "Descriptive statistics", "Data cleaning", "Charts"],
  },
  {
    id: "wordpress-guided-project",
    name: "Build a Full Website using WordPress (Guided Project)",
    provider: "Coursera",
    platform: "Coursera",
    instructor: "Stacey Shanklin-Langford",
    status: "completed",
    date: "2020-12",
    verifyUrl: "https://www.coursera.org/account/accomplishments/verify/6L926FGW6DT3",
    syllabusUrl: "https://www.coursera.org/projects/build-a-full-website-using-wordpress",
    topics: ["WordPress", "Themes & plugins", "Web content"],
  },
  {
    id: "aws-modern-java",
    name: "Building Modern Java Applications on AWS",
    provider: "Amazon Web Services (AWS)",
    platform: "Coursera",
    status: "completed",
    date: "2022-03",
    verifyUrl: "https://coursera.org/verify/VY4V3AXMX2S7",
    syllabusUrl: "https://www.coursera.org/learn/building-modern-java-applications-on-aws",
    topics: ["Java", "AWS"],
  },
  {
    id: "aws-cloud-technical-essentials",
    name: "AWS Cloud Technical Essentials",
    provider: "Amazon Web Services (AWS)",
    platform: "Coursera",
    instructor: "Morgan Willis",
    status: "completed",
    date: "2022-01",
    verifyUrl: "https://www.coursera.org/account/accomplishments/verify/MGH85QBGLKXV",
    syllabusUrl: "https://www.coursera.org/learn/aws-cloud-technical-essentials",
    topics: ["AWS", "IAM & security", "EC2 & Lambda", "S3, RDS & DynamoDB"],
  },
  {
    id: "java-testprep",
    name: "Java SE 8 & 11 Exam-Prep Courses (Skillsoft TestPrep)",
    provider: "Skillsoft",
    platform: "Metrix Learning",
    status: "completed",
    date: "2021-12",
    verifyUrl: "",
    syllabusUrl: "",
    topics: ["Java SE 8", "Java SE 11", "OOP", "Inheritance"],
    parts: [
      { name: "TestPrep 1Z0-808 Java SE 8 Programmer I", date: "2021-12", verifyUrl: "/cert-java-se8.pdf" },
      { name: "Java SE 8 Fundamentals: Data Manipulation and Inheritance", date: "2021-12", verifyUrl: "/cert-java-se8-data-inheritance.pdf" },
      { name: "Java SE 8 Fundamentals: Methods, Encapsulation, and Conditionals", date: "2021-12", verifyUrl: "/cert-java-se8-methods.pdf" },
      { name: "Java SE 8 Fundamentals: Classes and Objects", date: "2021-12", verifyUrl: "/cert-java-se8-fundamentals.pdf" },
      { name: "1Z0-806 Java SE 11 Programmer II: Arrays & Program Flow Control", date: "2021-12", verifyUrl: "/cert-java-se11-arrays.pdf" },
    ],
  },
];
