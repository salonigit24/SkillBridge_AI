/**
 * SkillBridge AI - Database Seeder
 * Seeds:
 *  1. MCQ Assessments across all 10 categories (Java, Python, C++, SQL, React, Node.js, JavaScript, HTML/CSS, Aptitude, DSA)
 *  2. 10 Academic Coding Practice Problems with Starter Code in Python, JS, Java, C++
 *  3. Verified Companies & 6 Realistic Jobs/Internships for Engineering Students
 *  4. Upcoming Placement Drives
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../.env") });

const Assessment = require("../models/Assessment");
const CodingQuestion = require("../models/CodingQuestion");
const Company = require("../models/Company");
const Job = require("../models/Job");
const PlacementDrive = require("../models/PlacementDrive");

const sampleAssessments = [
  {
    title: "Python Programming & Algorithms",
    category: "Python",
    type: "skill",
    durationMinutes: 15,
    passingScorePercentage: 60,
    skillTags: ["Python", "Data Structures"],
    questions: [
      {
        questionText: "Which keyword is used to define a function in Python?",
        options: ["function", "def", "func", "define"],
        correctAnswerIndex: 1,
        skillTag: "Python",
        explanation: "'def' is the standard reserved keyword to define functions in Python.",
      },
      {
        questionText: "What will `print(type([1, 2]))` output in Python?",
        options: ["<class 'tuple'>", "<class 'list'>", "<class 'array'>", "<class 'set'>"],
        correctAnswerIndex: 1,
        skillTag: "Python",
        explanation: "Square brackets denote list literals in Python.",
      },
      {
        questionText: "Which operator is used for exponentiation in Python?",
        options: ["^", "**", "//", "exp()"],
        correctAnswerIndex: 1,
        skillTag: "Python",
        explanation: "** is the exponentiation operator in Python (e.g. 2 ** 3 = 8).",
      },
      {
        questionText: "What is the average time complexity of looking up a key in a Python dict?",
        options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
        correctAnswerIndex: 0,
        skillTag: "Python",
        explanation: "Python dictionaries are implemented with hash tables, yielding average O(1) key lookup.",
      },
    ],
  },
  {
    title: "Java Fundamentals & OOP Concepts",
    category: "Java",
    type: "skill",
    durationMinutes: 15,
    passingScorePercentage: 60,
    skillTags: ["Java", "OOP", "Collections"],
    questions: [
      {
        questionText: "Which of the following is NOT a feature of Java?",
        options: ["Object-oriented", "Platform independent", "Pointers explicitly accessible", "Garbage collected"],
        correctAnswerIndex: 2,
        skillTag: "Java",
        explanation: "Java removes explicit pointer manipulation for security and memory safety.",
      },
      {
        questionText: "What is the return type of the hashCode() method in Java?",
        options: ["int", "long", "void", "String"],
        correctAnswerIndex: 0,
        skillTag: "Java",
        explanation: "hashCode() returns a 32-bit signed integer representation of an object.",
      },
      {
        questionText: "Which collection class allows null elements and maintains insertion order?",
        options: ["HashSet", "TreeSet", "LinkedHashSet", "PriorityQueue"],
        correctAnswerIndex: 2,
        skillTag: "Java",
        explanation: "LinkedHashSet maintains a doubly-linked list preserving insertion order and allowing null.",
      },
    ],
  },
  {
    title: "JavaScript & Modern ES6+ Web Development",
    category: "JavaScript",
    type: "skill",
    durationMinutes: 15,
    passingScorePercentage: 60,
    skillTags: ["JavaScript", "Frontend", "ES6"],
    questions: [
      {
        questionText: "Which keyword declares a block-scoped variable that cannot be reassigned?",
        options: ["var", "let", "const", "static"],
        correctAnswerIndex: 2,
        skillTag: "JavaScript",
        explanation: "'const' declares a block-scoped variable whose reference cannot be reassigned.",
      },
      {
        questionText: "What is the output of `typeof null` in JavaScript?",
        options: ["'null'", "'undefined'", "'object'", "'boolean'"],
        correctAnswerIndex: 2,
        skillTag: "JavaScript",
        explanation: "Due to historical implementation in JS, `typeof null` returns 'object'.",
      },
      {
        questionText: "Which method is used to convert a JSON string into a JavaScript object?",
        options: ["JSON.stringify()", "JSON.parse()", "JSON.toObject()", "JSON.convert()"],
        correctAnswerIndex: 1,
        skillTag: "JavaScript",
        explanation: "JSON.parse() parses a JSON string and constructs the JavaScript value/object.",
      },
    ],
  },
  {
    title: "HTML5 & CSS3 Responsive Layouts",
    category: "HTML/CSS",
    type: "skill",
    durationMinutes: 15,
    passingScorePercentage: 60,
    skillTags: ["HTML", "CSS", "Frontend"],
    questions: [
      {
        questionText: "Which HTML5 semantic element represents independent, self-contained content?",
        options: ["<section>", "<article>", "<div>", "<aside>"],
        correctAnswerIndex: 1,
        skillTag: "HTML/CSS",
        explanation: "<article> represents a self-contained composition in a document.",
      },
      {
        questionText: "Which CSS property is used to create a flex container?",
        options: ["display: flex", "flex: container", "float: left", "layout: flex"],
        correctAnswerIndex: 0,
        skillTag: "HTML/CSS",
        explanation: "Setting 'display: flex' on an element converts it into a flex container.",
      },
      {
        questionText: "What does CSS specificity hierarchy rank from highest to lowest?",
        options: ["Inline > ID > Class > Element", "ID > Inline > Element > Class", "Class > ID > Element > Inline", "Element > Class > ID > Inline"],
        correctAnswerIndex: 0,
        skillTag: "HTML/CSS",
        explanation: "Inline styles have highest specificity, followed by IDs, Classes/attributes, and Elements.",
      },
    ],
  },
  {
    title: "SQL & Relational Database Queries",
    category: "SQL",
    type: "skill",
    durationMinutes: 15,
    passingScorePercentage: 60,
    skillTags: ["SQL", "Database"],
    questions: [
      {
        questionText: "Which SQL clause is used to filter records resulting from a GROUP BY clause?",
        options: ["WHERE", "HAVING", "ORDER BY", "FILTER"],
        correctAnswerIndex: 1,
        skillTag: "SQL",
        explanation: "HAVING filters aggregated groups; WHERE filters individual rows before aggregation.",
      },
      {
        questionText: "Which join returns all rows from the left table and matching rows from the right table?",
        options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"],
        correctAnswerIndex: 1,
        skillTag: "SQL",
        explanation: "LEFT JOIN returns all records from left table and matched records from right.",
      },
      {
        questionText: "Which constraint ensures that all values in a column are unique and not null?",
        options: ["FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"],
        correctAnswerIndex: 1,
        skillTag: "SQL",
        explanation: "PRIMARY KEY uniquely identifies each record and does not allow NULL values.",
      },
    ],
  },
  {
    title: "Data Structures & Algorithms Placement Test",
    category: "DSA",
    type: "skill",
    durationMinutes: 20,
    passingScorePercentage: 60,
    skillTags: ["DSA", "Trees", "Graphs", "DP"],
    questions: [
      {
        questionText: "What is the worst-case time complexity of QuickSort?",
        options: ["O(N log N)", "O(N^2)", "O(N)", "O(log N)"],
        correctAnswerIndex: 1,
        skillTag: "DSA",
        explanation: "When the pivot chosen is consistently the smallest or largest element, QuickSort degrades to O(N^2).",
      },
      {
        questionText: "Which graph traversal algorithm uses a First-In-First-Out (FIFO) queue?",
        options: ["Depth First Search (DFS)", "Breadth First Search (BFS)", "Dijkstra's Algorithm", "Kruskal's Algorithm"],
        correctAnswerIndex: 1,
        skillTag: "DSA",
        explanation: "BFS explores nodes level by level using a FIFO queue.",
      },
      {
        questionText: "What is the height of a balanced binary search tree with N nodes?",
        options: ["O(1)", "O(log N)", "O(N)", "O(N^2)"],
        correctAnswerIndex: 1,
        skillTag: "DSA",
        explanation: "A balanced BST distributes nodes evenly, giving a height of O(log N).",
      },
    ],
  },
];

const sampleCodingQuestions = [
  {
    title: "Reverse a String",
    slug: "reverse-a-string",
    topic: "Strings",
    difficulty: "Easy",
    problemStatement:
      "Given a string `s`, return the reversed string.\n\nExample:\nInput: s = \"hello\"\nOutput: \"olleh\"",
    inputFormat: "s = \"hello\"",
    outputFormat: "\"olleh\"",
    constraints: "1 <= s.length <= 10^5",
    tags: ["String", "Two Pointers"],
    sampleTestCases: [
      { input: "\"hello\"", output: "\"olleh\"", explanation: "Characters in reverse order: o-l-l-e-h" },
      { input: "\"SkillBridge\"", output: "\"egdirBllikS\"", explanation: "Reversed string" },
    ],
    starterCode: {
      python: `def reverse_string(s: str) -> str:
    # Write your solution here
    return s[::-1]`,
      javascript: `function reverseString(s) {
  // Write your solution here
  return s.split("").reverse().join("");
}`,
      java: `class Solution {
    public static String reverseString(String s) {
        // Write your solution here
        return new StringBuilder(s).reverse().toString();
    }
}`,
      cpp: `#include <string>
#include <algorithm>
using namespace std;

string reverseString(string s) {
    // Write your solution here
    reverse(s.begin(), s.end());
    return s;
}`,
    },
  },
  {
    title: "Find Maximum Element",
    slug: "find-maximum-element",
    topic: "Arrays",
    difficulty: "Easy",
    problemStatement:
      "Given an array of integers `nums`, find and return the maximum element in the array.\n\nExample:\nInput: nums = [3, 7, 2, 9, 5]\nOutput: 9",
    inputFormat: "nums = [3, 7, 2, 9, 5]",
    outputFormat: "9",
    constraints: "1 <= nums.length <= 10^5\n-10^9 <= nums[i] <= 10^9",
    tags: ["Array", "Searching"],
    sampleTestCases: [
      { input: "[3, 7, 2, 9, 5]", output: "9", explanation: "9 is the greatest value in the array." },
      { input: "[-5, -1, -10]", output: "-1", explanation: "-1 is the maximum." },
    ],
    starterCode: {
      python: `def find_max(nums: list) -> int:
    # Write your solution here
    return max(nums)`,
      javascript: `function findMax(nums) {
  // Write your solution here
  return Math.max(...nums);
}`,
      java: `class Solution {
    public static int findMax(int[] nums) {
        int max = nums[0];
        for (int n : nums) if (n > max) max = n;
        return max;
    }
}`,
      cpp: `#include <vector>
#include <algorithm>
using namespace std;

int findMax(vector<int>& nums) {
    return *max_element(nums.begin(), nums.end());
}`,
    },
  },
  {
    title: "Check Palindrome",
    slug: "check-palindrome",
    topic: "Strings",
    difficulty: "Easy",
    problemStatement:
      "Given a string `s`, determine if it is a palindrome. A string is a palindrome if it reads the same forward and backward.",
    inputFormat: "s = \"racecar\"",
    outputFormat: "true",
    constraints: "1 <= s.length <= 10^5",
    tags: ["String", "Two Pointers"],
    sampleTestCases: [
      { input: "\"racecar\"", output: "true", explanation: "\"racecar\" reversed is \"racecar\"" },
      { input: "\"placement\"", output: "false", explanation: "Not a palindrome" },
    ],
    starterCode: {
      python: `def is_palindrome(s: str) -> bool:
    return s == s[::-1]`,
      javascript: `function isPalindrome(s) {
  return s === s.split("").reverse().join("");
}`,
      java: `class Solution {
    public static boolean isPalindrome(String s) {
        int left = 0, right = s.length() - 1;
        while (left < right) {
            if (s.charAt(left++) != s.charAt(right--)) return false;
        }
        return true;
    }
}`,
      cpp: `#include <string>
using namespace std;

bool isPalindrome(string s) {
    int l = 0, r = s.length() - 1;
    while (l < r) if (s[l++] != s[r--]) return false;
    return true;
}`,
    },
  },
  {
    title: "Count Vowels",
    slug: "count-vowels",
    topic: "Strings",
    difficulty: "Easy",
    problemStatement:
      "Given a string `s`, count and return the total number of vowels ('a', 'e', 'i', 'o', 'u', case-insensitive) in the string.",
    inputFormat: "s = \"placement readiness\"",
    outputFormat: "6",
    constraints: "1 <= s.length <= 10^5",
    tags: ["String", "Counting"],
    sampleTestCases: [
      { input: "\"hello world\"", output: "3", explanation: "'e', 'o', 'o' are vowels." },
      { input: "\"AI\"", output: "2", explanation: "'A' and 'I' are vowels." },
    ],
    starterCode: {
      python: `def count_vowels(s: str) -> int:
    vowels = set("aeiouAEIOU")
    return sum(1 for char in s if char in vowels)`,
      javascript: `function countVowels(s) {
  const matches = s.match(/[aeiou]/gi);
  return matches ? matches.length : 0;
}`,
      java: `class Solution {
    public static int countVowels(String s) {
        int count = 0;
        String v = "aeiouAEIOU";
        for (char c : s.toCharArray()) if (v.indexOf(c) != -1) count++;
        return count;
    }
}`,
      cpp: `#include <string>
using namespace std;

int countVowels(string s) {
    int count = 0;
    for (char c : s) {
        char lower = tolower(c);
        if (lower == 'a' || lower == 'e' || lower == 'i' || lower == 'o' || lower == 'u') count++;
    }
    return count;
}`,
    },
  },
  {
    title: "Find Duplicate Elements",
    slug: "find-duplicate-elements",
    topic: "Arrays",
    difficulty: "Medium",
    problemStatement:
      "Given an integer array `nums`, return a list of all elements that appear more than once in the array.",
    inputFormat: "nums = [4, 3, 2, 7, 8, 2, 3, 1]",
    outputFormat: "[2, 3]",
    constraints: "1 <= nums.length <= 10^5",
    tags: ["Array", "Hash Table"],
    sampleTestCases: [
      { input: "[1, 2, 3, 2, 1]", output: "[1, 2]", explanation: "1 and 2 appear multiple times." },
      { input: "[1, 2, 3]", output: "[]", explanation: "No duplicate elements." },
    ],
    starterCode: {
      python: `def find_duplicates(nums: list) -> list:
    seen, dupes = set(), set()
    for n in nums:
        if n in seen: dupes.add(n)
        seen.add(n)
    return sorted(list(dupes))`,
      javascript: `function findDuplicates(nums) {
  const seen = new Set();
  const duplicates = new Set();
  for (const n of nums) {
    if (seen.has(n)) duplicates.add(n);
    seen.add(n);
  }
  return Array.from(duplicates);
}`,
      java: `import java.util.*;
class Solution {
    public static List<Integer> findDuplicates(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        Set<Integer> dupes = new HashSet<>();
        for (int n : nums) {
            if (!seen.add(n)) dupes.add(n);
        }
        return new ArrayList<>(dupes);
    }
}`,
      cpp: `#include <vector>
#include <unordered_set>
using namespace std;

vector<int> findDuplicates(vector<int>& nums) {
    unordered_set<int> seen, dupes;
    for (int n : nums) {
        if (seen.count(n)) dupes.insert(n);
        seen.insert(n);
    }
    return vector<int>(dupes.begin(), dupes.end());
}`,
    },
  },
  {
    title: "Two Sum",
    slug: "two-sum",
    topic: "Arrays",
    difficulty: "Easy",
    problemStatement:
      "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to target.",
    inputFormat: "nums = [2, 7, 11, 15], target = 9",
    outputFormat: "[0, 1]",
    constraints: "2 <= nums.length <= 10^4",
    tags: ["Array", "Hash Table"],
    sampleTestCases: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]", explanation: "nums[0] + nums[1] == 9" },
      { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]", explanation: "nums[1] + nums[2] == 6" },
    ],
    starterCode: {
      python: `def two_sum(nums: list, target: int) -> list:
    lookup = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in lookup: return [lookup[diff], i]
        lookup[n] = i
    return []`,
      javascript: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) return [map.get(diff), i];
    map.set(nums[i], i);
  }
  return [];
}`,
      java: `import java.util.*;
class Solution {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int comp = target - nums[i];
            if (map.containsKey(comp)) return new int[]{map.get(comp), i};
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
      cpp: `#include <vector>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> map;
    for (int i = 0; i < nums.size(); i++) {
        int diff = target - nums[i];
        if (map.count(diff)) return {map[diff], i};
        map[nums[i]] = i;
    }
    return {};
}`,
    },
  },
  {
    title: "Fibonacci Series",
    slug: "fibonacci-series",
    topic: "Basic Algorithms",
    difficulty: "Easy",
    problemStatement:
      "Given an integer `n`, compute and return the n-th Fibonacci number, where F(0) = 0, F(1) = 1, and F(n) = F(n-1) + F(n-2).",
    inputFormat: "n = 6",
    outputFormat: "8",
    constraints: "0 <= n <= 30",
    tags: ["Math", "Dynamic Programming"],
    sampleTestCases: [
      { input: "n = 4", output: "3", explanation: "F(4) = F(3) + F(2) = 2 + 1 = 3" },
      { input: "n = 6", output: "8", explanation: "Series: 0, 1, 1, 2, 3, 5, 8" },
    ],
    starterCode: {
      python: `def fibonacci(n: int) -> int:
    if n <= 1: return n
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    return b`,
      javascript: `function fibonacci(n) {
  if (n <= 1) return n;
  let a = 0, b = 1;
  for (let i = 2; i <= n; i++) {
    const temp = a + b;
    a = b;
    b = temp;
  }
  return b;
}`,
      java: `class Solution {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        int a = 0, b = 1;
        for (int i = 2; i <= n; i++) {
            int temp = a + b;
            a = b;
            b = temp;
        }
        return b;
    }
}`,
      cpp: `int fibonacci(int n) {
    if (n <= 1) return n;
    int a = 0, b = 1;
    for (int i = 2; i <= n; i++) {
        int temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}`,
    },
  },
  {
    title: "Factorial",
    slug: "factorial",
    topic: "Basic Algorithms",
    difficulty: "Easy",
    problemStatement:
      "Given a non-negative integer `n`, compute and return its factorial (n!). Note that 0! = 1.",
    inputFormat: "n = 5",
    outputFormat: "120",
    constraints: "0 <= n <= 12",
    tags: ["Math", "Recursion"],
    sampleTestCases: [
      { input: "n = 5", output: "120", explanation: "5 * 4 * 3 * 2 * 1 = 120" },
      { input: "n = 0", output: "1", explanation: "0! is defined as 1" },
    ],
    starterCode: {
      python: `def factorial(n: int) -> int:
    if n <= 1: return 1
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result`,
      javascript: `function factorial(n) {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}`,
      java: `class Solution {
    public static long factorial(int n) {
        long res = 1;
        for (int i = 2; i <= n; i++) res *= i;
        return res;
    }
}`,
      cpp: `long long factorial(int n) {
    long long res = 1;
    for (int i = 2; i <= n; i++) res *= i;
    return res;
}`,
    },
  },
  {
    title: "Prime Number Check",
    slug: "prime-number-check",
    topic: "Basic Algorithms",
    difficulty: "Easy",
    problemStatement:
      "Given an integer `n`, determine whether it is a prime number. Return true if prime, otherwise false.",
    inputFormat: "n = 17",
    outputFormat: "true",
    constraints: "1 <= n <= 10^8",
    tags: ["Math", "Algorithms"],
    sampleTestCases: [
      { input: "n = 17", output: "true", explanation: "17 is divisible only by 1 and 17." },
      { input: "n = 4", output: "false", explanation: "4 is divisible by 2." },
    ],
    starterCode: {
      python: `def is_prime(n: int) -> bool:
    if n <= 1: return False
    for i in range(2, int(n**0.5) + 1):
        if n % i == 0: return False
    return True`,
      javascript: `function isPrime(n) {
  if (n <= 1) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}`,
      java: `class Solution {
    public static boolean isPrime(int n) {
        if (n <= 1) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }
}`,
      cpp: `bool isPrime(int n) {
    if (n <= 1) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}`,
    },
  },
  {
    title: "Array Sum",
    slug: "array-sum",
    topic: "Arrays",
    difficulty: "Easy",
    problemStatement:
      "Given an array of numbers `nums`, calculate and return the sum of all elements in the array.",
    inputFormat: "nums = [1, 2, 3, 4, 5]",
    outputFormat: "15",
    constraints: "0 <= nums.length <= 10^4",
    tags: ["Array", "Math"],
    sampleTestCases: [
      { input: "[1, 2, 3, 4, 5]", output: "15", explanation: "1 + 2 + 3 + 4 + 5 = 15" },
      { input: "[10, -2, 5]", output: "13", explanation: "10 - 2 + 5 = 13" },
    ],
    starterCode: {
      python: `def array_sum(nums: list) -> int:
    return sum(nums)`,
      javascript: `function arraySum(nums) {
  return nums.reduce((acc, curr) => acc + curr, 0);
}`,
      java: `class Solution {
    public static int arraySum(int[] nums) {
        int sum = 0;
        for (int n : nums) sum += n;
        return sum;
    }
}`,
      cpp: `#include <vector>
#include <numeric>
using namespace std;

int arraySum(vector<int>& nums) {
    return accumulate(nums.begin(), nums.end(), 0);
}`,
    },
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // 1. Seed Assessments
    for (const item of sampleAssessments) {
      await Assessment.findOneAndUpdate({ title: item.title }, item, { upsert: true, new: true });
    }
    console.log(`Seeded ${sampleAssessments.length} MCQ assessments.`);

    // 2. Seed All 10 Academic Coding Practice Questions
    for (const q of sampleCodingQuestions) {
      await CodingQuestion.findOneAndUpdate({ slug: q.slug }, q, { upsert: true, new: true });
    }
    console.log(`Seeded ${sampleCodingQuestions.length} classical academic coding questions.`);

    // 3. Seed Verified Partner Companies
    let companyGoogle = await Company.findOneAndUpdate(
      { name: "Google Technologies" },
      {
        name: "Google Technologies",
        industry: "Information Technology & Services",
        website: "https://careers.google.com",
        description: "Global cloud, search, and AI software engineering leader.",
        isVerified: true,
      },
      { upsert: true, new: true }
    );

    let companyTCS = await Company.findOneAndUpdate(
      { name: "Tata Consultancy Services" },
      {
        name: "Tata Consultancy Services",
        industry: "IT Services & Consulting",
        website: "https://www.tcs.com",
        description: "Leading multinational IT services, consulting, and business solutions organization.",
        isVerified: true,
      },
      { upsert: true, new: true }
    );

    let companyInfosys = await Company.findOneAndUpdate(
      { name: "Infosys" },
      {
        name: "Infosys",
        industry: "Information Technology",
        website: "https://www.infosys.com",
        description: "Global leader in next-generation digital services and consulting.",
        isVerified: true,
      },
      { upsert: true, new: true }
    );

    const User = require("../models/User");
    const adminUser = (await User.findOne({ role: "admin" })) || (await User.findOne());

    // 4. Seed 6 Diverse Engineering Jobs & Internships
    const sampleJobs = [
      {
        company: companyGoogle._id,
        title: "Frontend Developer (React.js)",
        description:
          "Build high-performance, accessible, and responsive user interfaces with React, JavaScript, HTML5, and CSS3.",
        requiredSkills: ["React", "JavaScript", "HTML", "CSS", "Git"],
        salary: { min: 900000, max: 1500000, currency: "INR" },
        location: "Bangalore",
        jobType: "Full-time",
        minReadinessScore: 50,
        isRemote: false,
        status: "open",
      },
      {
        company: companyGoogle._id,
        title: "Full Stack Developer Intern",
        description:
          "6-month placement internship. Build and maintain scalable backend services using Node.js, Express, and MongoDB.",
        requiredSkills: ["Node.js", "MongoDB", "JavaScript", "React", "Git"],
        salary: { min: 35000, max: 55000, currency: "INR" },
        stipend: 45000,
        location: "Hyderabad",
        jobType: "Internship",
        minReadinessScore: 40,
        isRemote: true,
        status: "open",
      },
      {
        company: companyTCS._id,
        title: "Software Developer Intern",
        description:
          "Develop enterprise Java modules, assist in database SQL design, and collaborate with agile engineering teams.",
        requiredSkills: ["Python", "Git", "SQL"],
        salary: { min: 25000, max: 40000, currency: "INR" },
        stipend: 30000,
        location: "Nagpur",
        jobType: "Internship",
        minReadinessScore: 30,
        isRemote: false,
        status: "open",
      },
      {
        company: companyInfosys._id,
        title: "Frontend Developer",
        description:
          "Create modern web client applications using modern UI engineering practices and responsive web layouts.",
        requiredSkills: ["HTML", "CSS", "JavaScript", "React"],
        salary: { min: 650000, max: 950000, currency: "INR" },
        location: "Pune",
        jobType: "Full-time",
        minReadinessScore: 45,
        isRemote: false,
        status: "open",
      },
      {
        company: companyTCS._id,
        title: "Graduate Systems Engineer (Java / Backend)",
        description:
          "Design robust backend workflows, database schemas with SQL, and participate in campus engineering rotations.",
        requiredSkills: ["Java", "SQL", "Git", "DSA"],
        salary: { min: 700000, max: 1100000, currency: "INR" },
        location: "Mumbai",
        jobType: "Full-time",
        minReadinessScore: 50,
        isRemote: false,
        status: "open",
      },
      {
        company: companyGoogle._id,
        title: "Data Analyst & Python Intern",
        description:
          "Work with real-world datasets, generate analytical insights using Python, and query enterprise SQL databases.",
        requiredSkills: ["Python", "SQL", "Git"],
        salary: { min: 40000, max: 60000, currency: "INR" },
        stipend: 50000,
        location: "Bangalore",
        jobType: "Internship",
        minReadinessScore: 35,
        isRemote: true,
        status: "open",
      },
    ];

    if (adminUser) {
      for (const j of sampleJobs) {
        await Job.findOneAndUpdate(
          { title: j.title },
          { ...j, postedBy: adminUser._id },
          { upsert: true, new: true }
        );
      }
      console.log(`Seeded ${sampleJobs.length} campus jobs and internships.`);

      // 5. Seed Upcoming Campus Placement Drive
      await PlacementDrive.findOneAndUpdate(
        { companyName: "Google Technologies" },
        {
          companyName: "Google Technologies",
          jobTitle: "Annual Campus SDE Placement Drive 2026",
          packageLPA: 14.5,
          driveDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          venue: "Main Campus Auditorium & Online Portal",
          eligibleBranches: ["CSE", "IT", "ECE", "EE"],
          minCGPA: 7.0,
          minReadinessScore: 50,
          registrationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          description: "Annual campus placement drive for Software Development and Cloud roles.",
          status: "upcoming",
          createdBy: adminUser._id,
        },
        { upsert: true }
      );
      console.log("Seeded campus placement drive.");
    }

    console.log("Database seeding completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
};

seed();
