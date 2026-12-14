/**
 * SkillBridge AI - Structured Learning Roadmap Generator
 * Creates realistic, curriculum-aligned academic roadmaps from missing skills.
 */

const CURRICULUM_CATALOG = {
  git: {
    skill: "Git & GitHub",
    title: "Version Control & Collaboration with Git",
    description: "Master distributed version control, branching workflows, pull requests, and open-source collaboration.",
    duration: "3 days",
    topics: [
      "Git installation, configuration, and init/clone commands",
      "Staging, committing, and inspecting commit history",
      "Branching, merging, and resolving merge conflicts",
      "Remote repositories, GitHub pull requests, and code reviews",
    ],
    learningResources: [
      { title: "Git Documentation & Book", url: "https://git-scm.com/doc", type: "Documentation" },
      { title: "GitHub Skills Interactive Guide", url: "https://skills.github.com", type: "Interactive" },
      { title: "Learn Git Branching Game", url: "https://learngitbranching.js.org", type: "Interactive" },
    ],
  },
  github: {
    skill: "GitHub",
    title: "GitHub Workflows & Collaboration",
    description: "Learn repository management, GitHub Actions, issues, and portfolio hosting.",
    duration: "2 days",
    topics: [
      "Creating repositories, README best practices, and markdown",
      "Forks, pull requests, and code review etiquette",
      "GitHub Pages deployment for student project portfolios",
    ],
    learningResources: [
      { title: "GitHub Official Guides", url: "https://docs.github.com", type: "Documentation" },
      { title: "FreeCodeCamp Git & GitHub Guide", url: "https://www.freecodecamp.org/news/git-and-github-for-beginners/", type: "Tutorial" },
    ],
  },
  react: {
    skill: "React",
    title: "Frontend Engineering with React.js",
    description: "Build reactive, declarative user interfaces with functional components, state, hooks, and routing.",
    duration: "7 days",
    topics: [
      "JSX syntax, functional components, and props passing",
      "State management with useState and user event handling",
      "Side effects and API calls with useEffect hook",
      "Client-side routing with React Router and context state management",
    ],
    learningResources: [
      { title: "Official React Documentation", url: "https://react.dev", type: "Documentation" },
      { title: "Full Stack Open - React", url: "https://fullstackopen.com/en/part1", type: "Course" },
      { title: "Scrimba Interactive React Course", url: "https://scrimba.com/learn/learnreact", type: "Interactive" },
    ],
  },
  node: {
    skill: "Node.js",
    title: "Backend Development with Node.js & Express",
    description: "Create robust, asynchronous RESTful APIs, handle HTTP requests, and manage server middleware.",
    duration: "5 days",
    topics: [
      "Node.js runtime, event loop, and asynchronous JavaScript",
      "Express.js framework setup, routing, and request/response flow",
      "Middleware creation (CORS, body-parser, auth tokens)",
      "RESTful API endpoints design, status codes, and error handling",
    ],
    learningResources: [
      { title: "Node.js Official Guide", url: "https://nodejs.org/en/docs", type: "Documentation" },
      { title: "Express.js Documentation", url: "https://expressjs.com", type: "Documentation" },
      { title: "MDN Express Tutorial", url: "https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs", type: "Tutorial" },
    ],
  },
  nodejs: {
    skill: "Node.js",
    title: "Backend Development with Node.js & Express",
    description: "Create robust, asynchronous RESTful APIs, handle HTTP requests, and manage server middleware.",
    duration: "5 days",
    topics: [
      "Node.js runtime, event loop, and asynchronous JavaScript",
      "Express.js framework setup, routing, and request/response flow",
      "Middleware creation (CORS, body-parser, auth tokens)",
      "RESTful API endpoints design, status codes, and error handling",
    ],
    learningResources: [
      { title: "Node.js Official Guide", url: "https://nodejs.org/en/docs", type: "Documentation" },
      { title: "Express.js Documentation", url: "https://expressjs.com", type: "Documentation" },
    ],
  },
  mongodb: {
    skill: "MongoDB",
    title: "NoSQL Database Design with MongoDB & Mongoose",
    description: "Store, query, and aggregate unstructured documents using MongoDB Atlas and Mongoose schemas.",
    duration: "4 days",
    topics: [
      "NoSQL document model, BSON format, and collections",
      "Connecting Node.js with Mongoose ODM and schema definition",
      "CRUD operations: create, read with filters, update, delete",
      "Database indexing, references, and aggregation pipelines",
    ],
    learningResources: [
      { title: "MongoDB University Free Courses", url: "https://learn.mongodb.com", type: "Course" },
      { title: "Mongoose ODM Documentation", url: "https://mongoosejs.com/docs/", type: "Documentation" },
    ],
  },
  python: {
    skill: "Python",
    title: "Python Core Programming & Problem Solving",
    description: "Master Python fundamentals, data structures, object-oriented concepts, and placement coding.",
    duration: "5 days",
    topics: [
      "Python data types, control flow, loops, and functions",
      "Built-in data structures: lists, tuples, dictionaries, sets",
      "Object-oriented programming: classes, inheritance, dunder methods",
      "File I/O, exception handling, and standard library modules",
    ],
    learningResources: [
      { title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/", type: "Documentation" },
      { title: "Real Python Tutorials", url: "https://realpython.com", type: "Tutorial" },
    ],
  },
  java: {
    skill: "Java",
    title: "Java OOP & Enterprise Fundamentals",
    description: "Develop strong object-oriented design skills, collections framework mastery, and memory concepts.",
    duration: "6 days",
    topics: [
      "Java syntax, JVM/JRE architecture, primitive types, and references",
      "Core OOP principles: encapsulation, inheritance, polymorphism, abstraction",
      "Java Collections Framework: ArrayList, LinkedList, HashMap, HashSet",
      "Exception handling, try-with-resources, and multithreading basics",
    ],
    learningResources: [
      { title: "Oracle Java Documentation", url: "https://docs.oracle.com/en/java/", type: "Documentation" },
      { title: "GeeksforGeeks Java Programming", url: "https://www.geeksforgeeks.org/java/", type: "Tutorial" },
    ],
  },
  javascript: {
    skill: "JavaScript",
    title: "Modern JavaScript (ES6+) for Web Development",
    description: "Understand scopes, closures, asynchronous execution, and modern language features.",
    duration: "5 days",
    topics: [
      "Arrow functions, destructuring, spread/rest operators, template literals",
      "Scope, closures, hoisting, and the JavaScript execution context",
      "Asynchronous programming: Callbacks, Promises, and Async/Await",
      "DOM manipulation, browser events, and Fetch API",
    ],
    learningResources: [
      { title: "JavaScript.info Comprehensive Tutorial", url: "https://javascript.info", type: "Tutorial" },
      { title: "MDN Web Docs - JavaScript", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", type: "Documentation" },
    ],
  },
  sql: {
    skill: "SQL / Relational Databases",
    title: "Relational Database Management & SQL Queries",
    description: "Write efficient queries, perform multi-table joins, subqueries, and understand ACID properties.",
    duration: "4 days",
    topics: [
      "Relational concepts, primary keys, foreign keys, and normalization (1NF-3NF)",
      "SELECT, WHERE, GROUP BY, HAVING, and aggregate functions",
      "INNER, LEFT, RIGHT, and FULL OUTER joins across tables",
      "Transactions, ACID properties, and query optimization indexing",
    ],
    learningResources: [
      { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com", type: "Interactive" },
      { title: "W3Schools SQL Tutorial", url: "https://www.w3schools.com/sql/", type: "Tutorial" },
    ],
  },
  mysql: {
    skill: "MySQL",
    title: "Relational Database Management with MySQL",
    description: "Schema design, writing complex queries, joins, transactions, and indexing in MySQL.",
    duration: "4 days",
    topics: [
      "MySQL table creation, data types, and primary/foreign keys",
      "Querying data with complex filters, aggregation, and grouping",
      "Multi-table joins (INNER, LEFT, RIGHT) and subqueries",
      "Indexing, transaction control (COMMIT/ROLLBACK), and performance",
    ],
    learningResources: [
      { title: "MySQL Official Tutorial", url: "https://dev.mysql.com/doc/refman/8.0/en/tutorial.html", type: "Documentation" },
      { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com", type: "Interactive" },
    ],
  },
  html: {
    skill: "HTML & CSS",
    title: "Responsive Web Foundations with HTML5 & CSS3",
    description: "Build semantic, accessible, and responsive layouts using modern CSS Flexbox and Grid.",
    duration: "3 days",
    topics: [
      "Semantic HTML5 tags, forms, validation, and accessibility basics",
      "CSS Box Model, selectors, specificity, and typography",
      "Responsive design with CSS Flexbox and Grid layouts",
      "Media queries and modern mobile-first styling principles",
    ],
    learningResources: [
      { title: "MDN Web Docs - HTML & CSS", url: "https://developer.mozilla.org/en-US/docs/Learn", type: "Documentation" },
      { title: "Flexbox Froggy Game", url: "https://flexboxfroggy.com", type: "Interactive" },
    ],
  },
  css: {
    skill: "CSS",
    title: "Responsive Web Foundations with CSS3",
    description: "Build responsive, visually appealing web interfaces with Flexbox, Grid, and animations.",
    duration: "3 days",
    topics: [
      "CSS Box Model, positioning, and cascade rules",
      "Modern layouts with CSS Flexbox and CSS Grid",
      "Responsive typography and media queries",
      "Transitions, keyframe animations, and styling best practices",
    ],
    learningResources: [
      { title: "MDN Web Docs - CSS", url: "https://developer.mozilla.org/en-US/docs/Web/CSS", type: "Documentation" },
      { title: "Grid Garden Game", url: "https://cssgridgarden.com", type: "Interactive" },
    ],
  },
  dsa: {
    skill: "Data Structures & Algorithms",
    title: "Data Structures & Algorithmic Problem Solving",
    description: "Master standard interview data structures, sorting algorithms, and complexity analysis.",
    duration: "10 days",
    topics: [
      "Time and space complexity analysis (Big-O notation)",
      "Arrays, strings, two-pointer technique, and sliding window",
      "Stacks, queues, linked lists, and recursion",
      "Trees (BST, traversals), graphs (BFS, DFS), and basic dynamic programming",
    ],
    learningResources: [
      { title: "NeetCode DSA Roadmap", url: "https://neetcode.io/roadmap", type: "Course" },
      { title: "GeeksforGeeks DSA Guide", url: "https://www.geeksforgeeks.org/data-structures/", type: "Tutorial" },
      { title: "LeetCode Top Interview Questions", url: "https://leetcode.com/problemset/all/", type: "Coding" },
    ],
  },
  cpp: {
    skill: "C++",
    title: "C++ Programming & STL Mastery",
    description: "Learn memory management, pointers, and the Standard Template Library for placement coding.",
    duration: "5 days",
    topics: [
      "Pointers, references, and dynamic memory allocation (new/delete)",
      "Object-oriented programming: constructors, destructors, virtual functions",
      "STL containers: vector, map, set, unordered_map, priority_queue",
      "STL algorithms: sort, binary_search, lower_bound, and lambda functions",
    ],
    learningResources: [
      { title: "LearnCpp.com Free Tutorials", url: "https://www.learncpp.com", type: "Tutorial" },
      { title: "C++ Reference Documentation", url: "https://en.cppreference.com", type: "Documentation" },
    ],
  },
};

/**
 * Normalizes skill strings for matching catalog entries
 */
function normalizeKey(skill) {
  return (skill || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Generates an array of structured roadmap items from a list of missing skill strings
 */
function generateRoadmapItems(missingSkills = []) {
  if (!missingSkills || missingSkills.length === 0) {
    return [];
  }

  const items = [];

  missingSkills.forEach((rawSkill, index) => {
    const key = normalizeKey(rawSkill);
    const catalogEntry =
      CURRICULUM_CATALOG[key] ||
      Object.entries(CURRICULUM_CATALOG).find(([k]) => key.includes(k) || k.includes(key))?.[1];

    if (catalogEntry) {
      items.push({
        skill: catalogEntry.skill || rawSkill,
        title: catalogEntry.title,
        description: catalogEntry.description,
        topics: catalogEntry.topics,
        learningResources: catalogEntry.learningResources,
        duration: catalogEntry.duration,
        status: "Not Started",
        progress: 0,
        isCompleted: false,
        priority: index === 0 ? "high" : index === 1 ? "medium" : "low",
        recommendationType: "course",
        resourceUrl: catalogEntry.learningResources[0]?.url || "https://developer.mozilla.org",
      });
    } else {
      // Default structured curriculum for any uncatalogued skill
      items.push({
        skill: rawSkill,
        title: `Mastery & Practice: ${rawSkill}`,
        description: `Comprehensive study module to build competency in ${rawSkill} for placement readiness.`,
        topics: [
          `Core concepts, architecture, and syntax of ${rawSkill}`,
          `Practical implementation exercises and sample mini-projects`,
          `Interview frequently asked questions and problem solving`,
        ],
        learningResources: [
          {
            title: `${rawSkill} Documentation & Reference`,
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(rawSkill)}`,
            type: "Documentation",
          },
          {
            title: `GeeksforGeeks ${rawSkill} Guide`,
            url: `https://www.geeksforgeeks.org/search/?q=${encodeURIComponent(rawSkill)}`,
            type: "Tutorial",
          },
        ],
        duration: "4 days",
        status: "Not Started",
        progress: 0,
        isCompleted: false,
        priority: "medium",
        recommendationType: "course",
        resourceUrl: `https://www.google.com/search?q=${encodeURIComponent(rawSkill + " tutorial")}`,
      });
    }
  });

  return items;
}

module.exports = {
  generateRoadmapItems,
  CURRICULUM_CATALOG,
};
