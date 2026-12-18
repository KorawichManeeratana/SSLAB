// packages/db/prisma/seed.ts
// Development sample data — safe to re-run (clears existing data first)
// Run: npm run seed -w @sslab/db
import 'dotenv/config'
import { PrismaClient, Prisma } from '../generated/prisma/client'

const prisma = new PrismaClient()

const STARTER_CODE = `exports.solve = function (db) {
  // db is a node:sqlite DatabaseSync instance
  // Example: return db.prepare('SELECT * FROM table_name').all()
  return []
}
`

// Each exercise is self-contained: its own schema, seed data and reference solution.
// The harness runs the solution and the student's code on two fresh copies
// of the same database and compares the returned rows.
// @@EXERCISES_START
const LECTURES = [
  {
    lecture_name: 'SQL Basics: Filtering and Sorting',
    lecture_week: '1',
    exercises: [
      {
        exc_name: 'Affordable Books in Stock',
        exc_difficulty: 'novice',
        exc_description:
          'Write a function solve(db) that returns every book priced below 500 that still has stock (stock greater than 0). ' +
          'Return only the columns id, title and price, sorted by price from lowest to highest.',
        exc_schema:
          'CREATE TABLE book (id INTEGER PRIMARY KEY, title TEXT NOT NULL, price INTEGER NOT NULL, stock INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO book VALUES " +
          "(1,'Node Basics',350,5)," +
          "(2,'Express in Action',450,0)," +
          "(3,'Prisma Deep Dive',600,3)," +
          "(4,'SQL 101',200,10)," +
          "(5,'JavaScript Tips',480,2)," +
          "(6,'Docker for Devs',520,0);",
        exc_solution:
          'SELECT id, title, price FROM book WHERE price < 500 AND stock > 0 ORDER BY price ASC',
        order_matters: true,
      },
      {
        exc_name: 'Authors from Thailand',
        exc_difficulty: 'novice',
        exc_description:
          "Write a function solve(db) that returns all authors whose country is 'Thailand'. " +
          'Return only the columns id and name, sorted alphabetically by name (A to Z).',
        exc_schema:
          'CREATE TABLE author (id INTEGER PRIMARY KEY, name TEXT NOT NULL, country TEXT NOT NULL);',
        exc_seed:
          "INSERT INTO author VALUES " +
          "(1,'Somchai Jaidee','Thailand')," +
          "(2,'Alice Walker','USA')," +
          "(3,'Anong Srisuk','Thailand')," +
          "(4,'Kenji Sato','Japan')," +
          "(5,'Pim Rattanakul','Thailand')," +
          "(6,'Maria Garcia','Spain');",
        exc_solution:
          "SELECT id, name FROM author WHERE country = 'Thailand' ORDER BY name ASC",
        order_matters: true,
      },
      {
        exc_name: 'Top 3 Most Expensive Products',
        exc_difficulty: 'novice',
        exc_description:
          'Write a function solve(db) that returns the 3 most expensive products. ' +
          'Return the columns id, name and price, sorted by price from highest to lowest. ' +
          'If two products have the same price, the one with the smaller id comes first.',
        exc_schema:
          'CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO product VALUES " +
          "(1,'Keyboard',1200)," +
          "(2,'Mouse',450)," +
          "(3,'Monitor',5900)," +
          "(4,'Headset',1200)," +
          "(5,'Webcam',1500)," +
          "(6,'USB Hub',390);",
        exc_solution:
          'SELECT id, name, price FROM product ORDER BY price DESC, id ASC LIMIT 3',
        order_matters: true,
      },
    ],
  },
  {
    lecture_name: 'Aggregation and Grouping',
    lecture_week: '2',
    exercises: [
      {
        exc_name: 'Count Books per Category',
        exc_difficulty: 'adept',
        exc_description:
          'Write a function solve(db) that counts how many books belong to each category. ' +
          'Return one row per category with the columns category and total. The order of rows does not matter.',
        exc_schema:
          'CREATE TABLE book (id INTEGER PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL);',
        exc_seed:
          "INSERT INTO book VALUES " +
          "(1,'Node Basics','Backend')," +
          "(2,'React Hooks','Frontend')," +
          "(3,'Express in Action','Backend')," +
          "(4,'SQL 101','Database')," +
          "(5,'CSS Grid','Frontend')," +
          "(6,'Prisma Deep Dive','Database')," +
          "(7,'NestJS Guide','Backend');",
        exc_solution:
          'SELECT category, COUNT(*) AS total FROM book GROUP BY category',
        order_matters: false,
      },
      {
        exc_name: 'Categories with Enough Stock',
        exc_difficulty: 'adept',
        exc_description:
          'Write a function solve(db) that sums the stock of all products in each category ' +
          'and returns only the categories whose total stock is at least 10. ' +
          'Return the columns category and total_stock, sorted by total_stock from highest to lowest.',
        exc_schema:
          'CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, stock INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO product VALUES " +
          "(1,'Keyboard','Accessories',4)," +
          "(2,'Mouse','Accessories',8)," +
          "(3,'Monitor','Displays',3)," +
          "(4,'Projector','Displays',1)," +
          "(5,'SSD 1TB','Storage',15)," +
          "(6,'HDD 2TB','Storage',6)," +
          "(7,'USB Hub','Accessories',2);",
        exc_solution:
          'SELECT category, SUM(stock) AS total_stock FROM product GROUP BY category HAVING SUM(stock) >= 10 ORDER BY total_stock DESC',
        order_matters: true,
      },
    ],
  },
  {
    lecture_name: 'Joining Tables',
    lecture_week: '3',
    exercises: [
      {
        exc_name: 'Orders with Customer Names',
        exc_difficulty: 'adept',
        exc_description:
          'Write a function solve(db) that lists every order together with the name of the customer who placed it. ' +
          'Return the columns order_id, customer_name and amount, sorted by order_id from lowest to highest.',
        exc_schema:
          'CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' +
          'CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customer(id), amount INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO customer VALUES (1,'Nattapong'),(2,'Siriporn'),(3,'Krit'),(4,'Mali');" +
          "INSERT INTO orders VALUES (101,1,1200),(102,2,450),(103,1,300),(104,3,980),(105,2,150);",
        exc_solution:
          'SELECT o.id AS order_id, c.name AS customer_name, o.amount FROM orders o JOIN customer c ON c.id = o.customer_id ORDER BY o.id ASC',
        order_matters: true,
      },
      {
        exc_name: 'Customers Without Orders',
        exc_difficulty: 'expert',
        exc_description:
          'Write a function solve(db) that finds every customer who has never placed an order. ' +
          'Return the columns id and name, sorted by id from lowest to highest.',
        exc_schema:
          'CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' +
          'CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customer(id), amount INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO customer VALUES (1,'Nattapong'),(2,'Siriporn'),(3,'Krit'),(4,'Mali'),(5,'Thanakorn');" +
          "INSERT INTO orders VALUES (101,1,1200),(102,2,450),(103,1,300),(104,2,150);",
        exc_solution:
          'SELECT c.id, c.name FROM customer c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL ORDER BY c.id ASC',
        order_matters: true,
      },
      {
        exc_name: 'Total Spent per Customer',
        exc_difficulty: 'expert',
        exc_description:
          'Write a function solve(db) that calculates how much each customer has spent in total. ' +
          'Customers who have never ordered must still appear with a total of 0. ' +
          'Return the columns id, name and total_spent, sorted by total_spent from highest to lowest; ' +
          'if two customers spent the same amount, the one with the smaller id comes first.',
        exc_schema:
          'CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' +
          'CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customer(id), amount INTEGER NOT NULL);',
        exc_seed:
          "INSERT INTO customer VALUES (1,'Nattapong'),(2,'Siriporn'),(3,'Krit'),(4,'Mali');" +
          "INSERT INTO orders VALUES (101,1,1200),(102,2,450),(103,1,300),(104,3,980),(105,2,1050);",
        exc_solution:
          'SELECT c.id, c.name, COALESCE(SUM(o.amount), 0) AS total_spent FROM customer c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY total_spent DESC, c.id ASC',
        order_matters: true,
      },
    ],
  },
] as const
// @@EXERCISES_END

// ---------------------------------------------------------------------------
// Advanced exercises: multiple tables, foreign keys, self-joins, window functions
// Several exercises share one database so students can reuse what they learned.
// ---------------------------------------------------------------------------
const SCHOOL_SCHEMA =
  'CREATE TABLE student (id INTEGER PRIMARY KEY, name TEXT NOT NULL, year INTEGER NOT NULL);' +
  'CREATE TABLE course (id INTEGER PRIMARY KEY, code TEXT NOT NULL UNIQUE, title TEXT NOT NULL);' +
  'CREATE TABLE enrollment (id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES student(id), course_id INTEGER NOT NULL REFERENCES course(id), score INTEGER);'

const SCHOOL_SEED =
  "INSERT INTO student VALUES (1,'Arthit',2),(2,'Benjamas',3),(3,'Chalerm',2),(4,'Duangjai',4),(5,'Ekachai',3),(6,'Fah',2);" +
  "INSERT INTO course VALUES (1,'WEB201','Server-Side Web Development'),(2,'DB101','Database Systems'),(3,'NET210','Computer Networks'),(4,'SEC300','Web Security'),(5,'AI350','Applied Machine Learning');" +
  'INSERT INTO enrollment VALUES ' +
  '(1,1,1,78),(2,2,1,91),(3,3,1,NULL),(4,4,1,91),' +
  '(5,1,2,65),(6,2,2,88),(7,5,2,72),' +
  '(8,3,3,NULL),(9,6,3,NULL),' +
  '(10,4,4,95),(11,5,4,83),(12,6,4,95);'

const SHOP_SCHEMA =
  'CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' +
  'CREATE TABLE product (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price INTEGER NOT NULL);' +
  'CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customer(id), order_date TEXT NOT NULL);' +
  'CREATE TABLE order_item (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), product_id INTEGER NOT NULL REFERENCES product(id), quantity INTEGER NOT NULL, unit_price INTEGER NOT NULL);'

const SHOP_SEED =
  "INSERT INTO customer VALUES (1,'Nattapong'),(2,'Siriporn'),(3,'Krit'),(4,'Mali'),(5,'Thanakorn');" +
  "INSERT INTO product VALUES (1,'Mechanical Keyboard','Electronics',2500),(2,'Wireless Mouse','Electronics',800),(3,'Desk Lamp','Home',650),(4,'Notebook A5','Stationery',45),(5,'Gel Pen Set','Stationery',120),(6,'Office Chair','Home',4200),(7,'USB-C Hub','Electronics',1100);" +
  "INSERT INTO orders VALUES (1,1,'2026-01-05'),(2,2,'2026-01-18'),(3,1,'2026-02-02'),(4,3,'2026-02-14'),(5,4,'2026-02-20'),(6,2,'2026-03-03'),(7,3,'2026-03-11');" +
  'INSERT INTO order_item VALUES ' +
  '(1,1,1,1,2500),(2,1,4,3,45),' +
  '(3,2,3,2,650),(4,2,5,1,120),' +
  '(5,3,2,2,750),(6,3,7,1,1100),' +
  '(7,4,4,10,40),(8,4,5,4,120),' +
  '(9,5,6,1,4200),' +
  '(10,6,1,1,2400),(11,6,3,1,650),' +
  '(12,7,3,3,600);'

const COMPANY_SCHEMA =
  'CREATE TABLE department (id INTEGER PRIMARY KEY, name TEXT NOT NULL);' +
  'CREATE TABLE employee (id INTEGER PRIMARY KEY, name TEXT NOT NULL, salary INTEGER NOT NULL, department_id INTEGER NOT NULL REFERENCES department(id), manager_id INTEGER REFERENCES employee(id));'

const COMPANY_SEED =
  "INSERT INTO department VALUES (1,'Engineering'),(2,'Marketing'),(3,'Finance');" +
  'INSERT INTO employee VALUES ' +
  "(1,'Somsak',95000,1,NULL)," +
  "(2,'Wanida',72000,1,1)," +
  "(3,'Piti',98000,1,1)," +
  "(4,'Kanya',72000,1,2)," +
  "(5,'Anan',60000,2,NULL)," +
  "(6,'Malee',64000,2,5)," +
  "(7,'Chai',58000,2,5)," +
  "(8,'Rattana',80000,3,NULL)," +
  "(9,'Preecha',80000,3,8)," +
  "(10,'Nok',65000,1,2);"

const ADVANCED_LECTURES = [
  {
    lecture_name: 'Multi-Table Joins',
    lecture_week: '4',
    exercises: [
      {
        exc_name: 'Course Enrollment Summary',
        exc_difficulty: 'expert',
        exc_description:
          'The school database has three tables: student, course and enrollment (a student can enroll in many courses). ' +
          'An enrollment with a NULL score has not been graded yet. ' +
          'Write a function solve(db) that returns one row for EVERY course, including courses nobody has enrolled in, with the columns: ' +
          'code, title, enrolled (number of enrollments) and graded (number of enrollments that have a score). ' +
          'Sort by enrolled from highest to lowest; if two courses have the same number, sort by code (A to Z).',
        exc_schema: SCHOOL_SCHEMA,
        exc_seed: SCHOOL_SEED,
        exc_solution:
          'SELECT c.code, c.title, COUNT(e.id) AS enrolled, COUNT(e.score) AS graded ' +
          'FROM course c LEFT JOIN enrollment e ON e.course_id = c.id ' +
          'GROUP BY c.id, c.code, c.title ORDER BY enrolled DESC, c.code ASC',
        order_matters: true,
      },
      {
        exc_name: 'Best-Selling Products by Revenue',
        exc_difficulty: 'expert',
        exc_description:
          'The shop database has four tables: customer, product, orders and order_item. ' +
          'Each order_item stores the quantity and the unit_price paid at the time of the order (which may differ from the current product price). ' +
          'Write a function solve(db) that returns the 3 products with the highest revenue, where revenue = SUM(quantity * unit_price). ' +
          'Return the columns id, name, units_sold and revenue, sorted by revenue from highest to lowest; ' +
          'if two products have the same revenue, the one with the smaller id comes first.',
        exc_schema: SHOP_SCHEMA,
        exc_seed: SHOP_SEED,
        exc_solution:
          'SELECT p.id, p.name, SUM(oi.quantity) AS units_sold, SUM(oi.quantity * oi.unit_price) AS revenue ' +
          'FROM order_item oi JOIN product p ON p.id = oi.product_id ' +
          'GROUP BY p.id, p.name ORDER BY revenue DESC, p.id ASC LIMIT 3',
        order_matters: true,
      },
      {
        exc_name: 'Monthly Sales Report',
        exc_difficulty: 'expert',
        exc_description:
          'Using the shop database, write a function solve(db) that summarises sales per month. ' +
          'order_date is stored as text in the format YYYY-MM-DD. ' +
          "Return the columns month (format 'YYYY-MM'), order_count (number of distinct orders in that month) and revenue (total of quantity * unit_price), " +
          'sorted by month from earliest to latest. ' +
          'Be careful: an order with several items must still be counted as one order.',
        exc_schema: SHOP_SCHEMA,
        exc_seed: SHOP_SEED,
        exc_solution:
          "SELECT substr(o.order_date, 1, 7) AS month, COUNT(DISTINCT o.id) AS order_count, SUM(oi.quantity * oi.unit_price) AS revenue " +
          'FROM orders o JOIN order_item oi ON oi.order_id = o.id ' +
          'GROUP BY month ORDER BY month ASC',
        order_matters: true,
      },
      {
        exc_name: 'Customers Who Never Bought Electronics',
        exc_difficulty: 'expert',
        exc_description:
          'Using the shop database, write a function solve(db) that finds customers who have placed at least one order, ' +
          "but have never bought any product in the 'Electronics' category. " +
          'Customers who have never placed an order must NOT appear in the result. ' +
          'Return the columns id and name, sorted by id from lowest to highest.',
        exc_schema: SHOP_SCHEMA,
        exc_seed: SHOP_SEED,
        exc_solution:
          'SELECT c.id, c.name FROM customer c ' +
          'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) ' +
          'AND NOT EXISTS (' +
          'SELECT 1 FROM orders o JOIN order_item oi ON oi.order_id = o.id JOIN product p ON p.id = oi.product_id ' +
          "WHERE o.customer_id = c.id AND p.category = 'Electronics') " +
          'ORDER BY c.id ASC',
        order_matters: true,
      },
    ],
  },
  {
    lecture_name: 'Self-Joins, Subqueries and Window Functions',
    lecture_week: '5',
    exercises: [
      {
        exc_name: 'Top Scorer per Course',
        exc_difficulty: 'expert',
        exc_description:
          'Using the school database (student, course, enrollment), write a function solve(db) that finds the top-scoring student in each course. ' +
          'Ignore enrollments that have not been graded (score is NULL), and skip courses that have no graded enrollments at all. ' +
          'If two students share the highest score in a course, pick the one with the smaller student id. ' +
          'Return the columns code, student_name and score, sorted by code (A to Z).',
        exc_schema: SCHOOL_SCHEMA,
        exc_seed: SCHOOL_SEED,
        exc_solution:
          'SELECT code, student_name, score FROM (' +
          'SELECT c.code, s.name AS student_name, e.score, ' +
          'ROW_NUMBER() OVER (PARTITION BY c.id ORDER BY e.score DESC, s.id ASC) AS rn ' +
          'FROM enrollment e JOIN course c ON c.id = e.course_id JOIN student s ON s.id = e.student_id ' +
          'WHERE e.score IS NOT NULL) WHERE rn = 1 ORDER BY code ASC',
        order_matters: true,
      },
      {
        exc_name: 'Employees Who Earn More Than Their Manager',
        exc_difficulty: 'expert',
        exc_description:
          'The company database has two tables: department and employee. ' +
          'employee.manager_id points to another row in the same employee table (a self-referencing foreign key); top-level managers have NULL. ' +
          'Write a function solve(db) that returns every employee whose salary is strictly greater than their own manager\'s salary. ' +
          'Return the columns employee, manager and department (the employee\'s department name), sorted by the employee\'s id.',
        exc_schema: COMPANY_SCHEMA,
        exc_seed: COMPANY_SEED,
        exc_solution:
          'SELECT e.name AS employee, m.name AS manager, d.name AS department ' +
          'FROM employee e JOIN employee m ON m.id = e.manager_id JOIN department d ON d.id = e.department_id ' +
          'WHERE e.salary > m.salary ORDER BY e.id ASC',
        order_matters: true,
      },
      {
        exc_name: 'Salary Rank Within Department',
        exc_difficulty: 'expert',
        exc_description:
          'Using the company database, write a function solve(db) that ranks employees by salary inside their own department, highest salary = rank 1. ' +
          'Employees with the same salary in the same department share the same rank, and the next rank is skipped (1, 2, 2, 4). ' +
          'Return the columns department, name, salary and salary_rank, ' +
          'sorted by department name (A to Z), then salary_rank, then employee name (A to Z).',
        exc_schema: COMPANY_SCHEMA,
        exc_seed: COMPANY_SEED,
        exc_solution:
          'SELECT d.name AS department, e.name, e.salary, ' +
          'RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS salary_rank ' +
          'FROM employee e JOIN department d ON d.id = e.department_id ' +
          'ORDER BY department ASC, salary_rank ASC, e.name ASC',
        order_matters: true,
      },
    ],
  },
] as const

// ---------------------------------------------------------------------------
// HTTP exercises: learners write Express routes, graded by harness/run-http.js
// Each test case sends one request; Run and Submit both use every case.
// ---------------------------------------------------------------------------
const HTTP_STARTER_CODE = `module.exports = function register(app, db) {
  // app is an Express app (express.json() is already enabled)
  // db is a node:sqlite DatabaseSync instance
  app.get('/api/example', (req, res) => {
    res.json([])
  })
}
`

const BOOKSTORE_SCHEMA =
  'CREATE TABLE book (id INTEGER PRIMARY KEY, title TEXT NOT NULL, price INTEGER NOT NULL, stock INTEGER NOT NULL);'

const BOOKSTORE_SEED =
  'INSERT INTO book VALUES ' +
  "(1,'Node Basics',350,5)," +
  "(2,'Express in Action',450,0)," +
  "(3,'Prisma Deep Dive',600,3)," +
  "(4,'SQL 101',200,10)," +
  "(5,'JavaScript Tips',480,2)," +
  "(6,'Docker for Devs',520,0);"

const HTTP_LECTURES = [
  {
    lecture_name: 'Building REST APIs',
    lecture_week: '6',
    exercises: [
      {
        exc_name: 'GET /api/books with a Price Filter',
        exc_difficulty: 'adept',
        exc_description:
          'Write an Express route GET /api/books that accepts a query parameter maxPrice. ' +
          'Respond with status 200 and a JSON array of the books priced below maxPrice that still have stock (stock greater than 0). ' +
          'Each item must contain only id, title and price, sorted by price from lowest to highest. ' +
          'If maxPrice is missing or is not a number, respond with status 400.',
        testcases: [
          {
            case_name: 'returns in-stock books under 500, cheapest first',
            method: 'GET',
            path: '/api/books?maxPrice=500',
            expected_status: 200,
            expected_body: [
              { id: 4, title: 'SQL 101', price: 200 },
              { id: 1, title: 'Node Basics', price: 350 },
              { id: 5, title: 'JavaScript Tips', price: 480 },
            ],
          },
          {
            case_name: 'returns an empty array when nothing matches',
            method: 'GET',
            path: '/api/books?maxPrice=100',
            expected_status: 200,
            expected_body: [],
          },
          {
            case_name: 'rejects a non-numeric maxPrice with 400',
            method: 'GET',
            path: '/api/books?maxPrice=abc',
            expected_status: 400,
          },
          {
            case_name: 'works with a different maxPrice',
            method: 'GET',
            path: '/api/books?maxPrice=400',
            expected_status: 200,
            expected_body: [
              { id: 4, title: 'SQL 101', price: 200 },
              { id: 1, title: 'Node Basics', price: 350 },
            ],
          },
          {
            case_name: 'rejects a missing maxPrice with 400',
            method: 'GET',
            path: '/api/books',
            expected_status: 400,
          },
        ],
      },
      {
        exc_name: 'GET /api/books/:id',
        exc_difficulty: 'adept',
        exc_description:
          'Write an Express route GET /api/books/:id that returns a single book. ' +
          'If the book exists, respond with status 200 and a JSON object with the fields id, title, price and stock. ' +
          'If no book has that id, respond with status 404. ' +
          'If the id is not a whole number, respond with status 400.',
        testcases: [
          {
            case_name: 'returns an existing book',
            method: 'GET',
            path: '/api/books/4',
            expected_status: 200,
            expected_body: { id: 4, title: 'SQL 101', price: 200, stock: 10 },
          },
          {
            case_name: 'responds 404 when the book does not exist',
            method: 'GET',
            path: '/api/books/999',
            expected_status: 404,
          },
          {
            case_name: 'responds 400 when the id is not a number',
            method: 'GET',
            path: '/api/books/abc',
            expected_status: 400,
          },
          {
            case_name: 'returns a different existing book',
            method: 'GET',
            path: '/api/books/2',
            expected_status: 200,
            expected_body: { id: 2, title: 'Express in Action', price: 450, stock: 0 },
          },
        ],
      },
      {
        exc_name: 'POST /api/books',
        exc_difficulty: 'expert',
        exc_description:
          'Write an Express route POST /api/books that adds a new book. The request body is JSON with the fields title, price and stock. ' +
          'Validate the input: title must be a non-empty string, and price and stock must be whole numbers that are 0 or greater. ' +
          'If the input is invalid, respond with status 400 and do not insert anything. ' +
          'Otherwise insert the book and respond with status 201 and the created book as a JSON object with the fields id, title, price and stock.',
        testcases: [
          {
            case_name: 'creates a book and returns it with its new id',
            method: 'POST',
            path: '/api/books',
            body: { title: 'Clean APIs', price: 390, stock: 4 },
            expected_status: 201,
            expected_body: { id: 7, title: 'Clean APIs', price: 390, stock: 4 },
          },
          {
            case_name: 'rejects a missing title with 400',
            method: 'POST',
            path: '/api/books',
            body: { price: 390, stock: 4 },
            expected_status: 400,
          },
          {
            case_name: 'rejects a negative price with 400',
            method: 'POST',
            path: '/api/books',
            body: { title: 'Broken Book', price: -10, stock: 1 },
            expected_status: 400,
          },
          {
            case_name: 'accepts a book with zero stock',
            method: 'POST',
            path: '/api/books',
            body: { title: 'Coming Soon', price: 500, stock: 0 },
            expected_status: 201,
            expected_body: { id: 7, title: 'Coming Soon', price: 500, stock: 0 },
          },
          {
            case_name: 'rejects a non-numeric stock with 400',
            method: 'POST',
            path: '/api/books',
            body: { title: 'Odd Book', price: 100, stock: 'many' },
            expected_status: 400,
          },
        ],
      },
    ],
  },
] as const

// ---------------------------------------------------------------------------
// Deadlines, status and type per exercise (keyed by exc_name)
// Deadlines are relative to the moment the seed runs, so every state on the
// Exercises page shows up: closed, due soon (< 24 h), open and locked.
// Re-run the seed to reset them.
// ---------------------------------------------------------------------------
const HOUR = 60 * 60 * 1000

/** n days from today at 23:59 Bangkok time (negative = in the past) */
function deadlineInDays(n: number): Date {
  const bkk = new Date(Date.now() + 7 * HOUR) // Bangkok wall clock expressed in UTC fields
  return new Date(Date.UTC(bkk.getUTCFullYear(), bkk.getUTCMonth(), bkk.getUTCDate() + n, 23 - 7, 59))
}

const hoursFromNow = (h: number) => new Date(Date.now() + h * HOUR)

type Schedule = {
  deadline: Date | null
  status?: 'available' | 'unavailable'
  type?: 'practice' | 'exam'
}

const SCHEDULE: Record<string, Schedule> = {
  // Week 1 — closed two weeks ago
  'Affordable Books in Stock': { deadline: deadlineInDays(-14) },
  'Authors from Thailand': { deadline: deadlineInDays(-14) },
  'Top 3 Most Expensive Products': { deadline: deadlineInDays(-14) },
  // Week 2 — closed last week
  'Count Books per Category': { deadline: deadlineInDays(-7) },
  'Categories with Enough Stock': { deadline: deadlineInDays(-7) },
  // Week 3 — closed yesterday
  'Orders with Customer Names': { deadline: deadlineInDays(-1) },
  'Customers Without Orders': { deadline: deadlineInDays(-1) },
  'Total Spent per Customer': { deadline: deadlineInDays(-1) },
  // Week 4 — open
  'Course Enrollment Summary': { deadline: deadlineInDays(2) },
  'Best-Selling Products by Revenue': { deadline: deadlineInDays(2) },
  'Monthly Sales Report': { deadline: deadlineInDays(5) },
  'Customers Who Never Bought Electronics': { deadline: deadlineInDays(5) },
  // Week 5 — open, one exam, one not published yet, one without a deadline
  'Top Scorer per Course': { deadline: null },
  'Employees Who Earn More Than Their Manager': { deadline: deadlineInDays(9), type: 'exam' },
  'Salary Rank Within Department': { deadline: deadlineInDays(12), status: 'unavailable' },
  // Week 6 (HTTP)
  'GET /api/books with a Price Filter': { deadline: hoursFromNow(18) }, // "Due soon"
  'GET /api/books/:id': { deadline: deadlineInDays(-1) }, // closed: shows an HTTP review
  'POST /api/books': { deadline: deadlineInDays(9) },
}

const scheduleFor = (name: string): Schedule => SCHEDULE[name] ?? { deadline: null }

// ---------------------------------------------------------------------------
// Sample submissions for the test student (keyed by exc_name)
// `result` follows the shape the grading harness really stores (checked against
// real submissions):
//   QUERY: { ok, passed, failed, cases: [{ name, pass, reason?, actual?, actualRows?, expectedRows? }] }
//   HTTP:  { ok, passed, failed, logs, cases: [{ name, pass, reason?, status, body, request, expectedStatus }] }
// ---------------------------------------------------------------------------
type Attempt = {
  verdict: 'ACCEPTED' | 'WRONG_ANSWER' | 'RUNTIME_ERROR'
  score: number
  hoursBeforeDeadline: number // when it was submitted, counted back from min(deadline, now)
  execTime: number
  code: string
  result: Prisma.InputJsonObject
}

/** QUERY: one case named after the exercise */
const queryResult = (name: string, pass: boolean, extra: Prisma.InputJsonObject = {}): Prisma.InputJsonObject => ({
  ok: true,
  passed: pass ? 1 : 0,
  failed: pass ? 0 : 1,
  cases: [{ name, pass, ...extra }],
})

/** HTTP: one entry per test case, as run-http.js reports it */
const httpCase = (
  name: string,
  method: string,
  path: string,
  pass: boolean,
  status: number,
  expectedStatus: number,
  body: Prisma.InputJsonValue,
  reason?: string,
): Prisma.InputJsonObject => ({
  name,
  pass,
  status,
  body,
  request: { method, path },
  expectedStatus,
  ...(reason ? { reason } : {}),
})

const httpResult = (cases: Prisma.InputJsonObject[]): Prisma.InputJsonObject => ({
  ok: true,
  logs: [],
  passed: cases.filter((c) => c.pass === true).length,
  failed: cases.filter((c) => c.pass !== true).length,
  cases,
})

/** Express's default page for a route that does not exist */
const cannotGet = (path: string) =>
  `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>Error</title>\n</head>\n<body>\n<pre>Cannot GET ${path}</pre>\n</body>\n</html>\n`

const SUBMISSIONS: Record<string, Attempt[]> = {
  // closed · submitted (best = attempt 2, 100)
  'Affordable Books in Stock': [
    {
      verdict: 'WRONG_ANSWER',
      score: 0,
      hoursBeforeDeadline: 30,
      execTime: 41,
      code: "exports.solve = function (db) {\n  return db.prepare('SELECT id, title, price FROM book WHERE price < 500 ORDER BY price').all()\n}\n",
      result: queryResult('Affordable Books in Stock', false, {
        actual: [
          { id: 4, title: 'SQL 101', price: 200 },
          { id: 1, title: 'Node Basics', price: 350 },
          { id: 2, title: 'Express in Action', price: 450 },
          { id: 5, title: 'JavaScript Tips', price: 480 },
        ],
        reason: 'Expected 3 rows but got 4',
        actualRows: 4,
        expectedRows: 3,
      }),
    },
    {
      verdict: 'ACCEPTED',
      score: 100,
      hoursBeforeDeadline: 26,
      execTime: 38,
      code: "exports.solve = function (db) {\n  return db.prepare('SELECT id, title, price FROM book WHERE price < 500 AND stock > 0 ORDER BY price').all()\n}\n",
      result: queryResult('Affordable Books in Stock', true),
    },
  ],
  // closed · submitted (accepted on first try)
  'Count Books per Category': [
    {
      verdict: 'ACCEPTED',
      score: 100,
      hoursBeforeDeadline: 48,
      execTime: 35,
      code: "exports.solve = function (db) {\n  return db.prepare('SELECT category, COUNT(*) AS total FROM book GROUP BY category').all()\n}\n",
      result: queryResult('Count Books per Category', true),
    },
  ],
  // closed · submitted (runtime error only)
  // NOTE: the exact shape of a RUNTIME_ERROR result has not been checked against a real submission yet
  'Orders with Customer Names': [
    {
      verdict: 'RUNTIME_ERROR',
      score: 0,
      hoursBeforeDeadline: 5,
      execTime: 22,
      code: "exports.solve = function (db) {\n  return db.prepare('SELECT o.id AS order_id, customer_name, o.amount FROM orders o ORDER BY o.id').all()\n}\n",
      result: queryResult('Orders with Customer Names', false, { error: 'no such column: customer_name' }),
    },
  ],
  // open · submitted (wrong answer) — copied from a real submission
  'Course Enrollment Summary': [
    {
      verdict: 'WRONG_ANSWER',
      score: 0,
      hoursBeforeDeadline: 3,
      execTime: 243,
      code: "exports.solve = function (db) {\n  return db.prepare(`SELECT c.code, c.title, COUNT(*) AS enrolled, COUNT(e.score) AS graded\n    FROM course c JOIN enrollment e ON e.course_id = c.id\n    GROUP BY c.id ORDER BY enrolled DESC, c.code`).all()\n}\n",
      result: queryResult('Course Enrollment Summary', false, {
        actual: [
          { code: 'WEB201', title: 'Server-Side Web Development', graded: 3, enrolled: 4 },
          { code: 'DB101', title: 'Database Systems', graded: 3, enrolled: 3 },
          { code: 'SEC300', title: 'Web Security', graded: 3, enrolled: 3 },
          { code: 'NET210', title: 'Computer Networks', graded: 0, enrolled: 2 },
        ],
        reason: 'Expected 5 rows but got 4',
        actualRows: 4,
        expectedRows: 5,
      }),
    },
  ],
  // open · due soon · submitted twice (best = 80)
  'GET /api/books with a Price Filter': [
    {
      verdict: 'WRONG_ANSWER',
      score: 20,
      hoursBeforeDeadline: 3,
      execTime: 151,
      code: "module.exports = function register(app, db) {\n  app.get('/api/books', (req, res) => {\n    const rows = db.prepare('SELECT id, title, price FROM book WHERE price < ?').all(Number(req.query.maxPrice))\n    res.json(rows)\n  })\n}\n",
      result: httpResult([
        httpCase('returns in-stock books under 500, cheapest first', 'GET', '/api/books?maxPrice=500', false, 200, 200,
          [
            { id: 1, title: 'Node Basics', price: 350 },
            { id: 2, title: 'Express in Action', price: 450 },
            { id: 4, title: 'SQL 101', price: 200 },
            { id: 5, title: 'JavaScript Tips', price: 480 },
          ],
          'Response body does not match'),
        httpCase('returns an empty array when nothing matches', 'GET', '/api/books?maxPrice=100', true, 200, 200, []),
        httpCase('rejects a non-numeric maxPrice with 400', 'GET', '/api/books?maxPrice=abc', false, 200, 400, [],
          'Expected status 400 but got 200'),
        httpCase('works with a different maxPrice', 'GET', '/api/books?maxPrice=400', false, 200, 200,
          [
            { id: 1, title: 'Node Basics', price: 350 },
            { id: 4, title: 'SQL 101', price: 200 },
          ],
          'Response body does not match'),
        httpCase('rejects a missing maxPrice with 400', 'GET', '/api/books', false, 200, 400, [],
          'Expected status 400 but got 200'),
      ]),
    },
    {
      verdict: 'WRONG_ANSWER',
      score: 80,
      hoursBeforeDeadline: 1,
      execTime: 142,
      code: "module.exports = function register(app, db) {\n  app.get('/api/books', (req, res) => {\n    const max = Number(req.query.maxPrice)\n    if (Number.isNaN(max)) return res.status(400).json({ error: 'maxPrice must be a number' })\n    const rows = db.prepare('SELECT id, title, price FROM book WHERE price < ? ORDER BY price').all(max)\n    res.json(rows)\n  })\n}\n",
      result: httpResult([
        httpCase('returns in-stock books under 500, cheapest first', 'GET', '/api/books?maxPrice=500', false, 200, 200,
          [
            { id: 4, title: 'SQL 101', price: 200 },
            { id: 1, title: 'Node Basics', price: 350 },
            { id: 2, title: 'Express in Action', price: 450 },
            { id: 5, title: 'JavaScript Tips', price: 480 },
          ],
          'Response body does not match'),
        httpCase('returns an empty array when nothing matches', 'GET', '/api/books?maxPrice=100', true, 200, 200, []),
        httpCase('rejects a non-numeric maxPrice with 400', 'GET', '/api/books?maxPrice=abc', true, 400, 400,
          { error: 'maxPrice must be a number' }),
        httpCase('works with a different maxPrice', 'GET', '/api/books?maxPrice=400', true, 200, 200, [
          { id: 4, title: 'SQL 101', price: 200 },
          { id: 1, title: 'Node Basics', price: 350 },
        ]),
        httpCase('rejects a missing maxPrice with 400', 'GET', '/api/books', true, 400, 400,
          { error: 'maxPrice must be a number' }),
      ]),
    },
  ],
  // closed · submitted (HTTP) — copied from a real submission of the starter code
  'GET /api/books/:id': [
    {
      verdict: 'WRONG_ANSWER',
      score: 25,
      hoursBeforeDeadline: 2,
      execTime: 503,
      code: HTTP_STARTER_CODE,
      result: httpResult([
        httpCase('returns an existing book', 'GET', '/api/books/4', false, 404, 200, cannotGet('/api/books/4'),
          'Expected status 200 but got 404'),
        httpCase('responds 404 when the book does not exist', 'GET', '/api/books/999', true, 404, 404,
          cannotGet('/api/books/999')),
        httpCase('responds 400 when the id is not a number', 'GET', '/api/books/abc', false, 404, 400,
          cannotGet('/api/books/abc'), 'Expected status 400 but got 404'),
        httpCase('returns a different existing book', 'GET', '/api/books/2', false, 404, 200, cannotGet('/api/books/2'),
          'Expected status 200 but got 404'),
      ]),
    },
  ],
}

// ---------------------------------------------------------------------------
// Reference solutions for HTTP exercises (shown on the review page after the
// deadline). The HTTP grader does not read exc_solution — expected results live
// in Testcase — so these are for students only.
// ---------------------------------------------------------------------------
const HTTP_SOLUTIONS: Record<string, string> = {
  'GET /api/books with a Price Filter': `module.exports = function register(app, db) {
  app.get('/api/books', (req, res) => {
    if (req.query.maxPrice === undefined) return res.status(400).json({ error: 'maxPrice is required' })
    const max = Number(req.query.maxPrice)
    if (Number.isNaN(max)) return res.status(400).json({ error: 'maxPrice must be a number' })
    const rows = db
      .prepare('SELECT id, title, price FROM book WHERE price < ? AND stock > 0 ORDER BY price ASC')
      .all(max)
    res.json(rows)
  })
}
`,
  'GET /api/books/:id': `module.exports = function register(app, db) {
  app.get('/api/books/:id', (req, res) => {
    if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ error: 'id must be a whole number' })
    const book = db.prepare('SELECT id, title, price, stock FROM book WHERE id = ?').get(Number(req.params.id))
    if (!book) return res.status(404).json({ error: 'book not found' })
    res.json(book)
  })
}
`,
  'POST /api/books': `module.exports = function register(app, db) {
  app.post('/api/books', (req, res) => {
    const { title, price, stock } = req.body ?? {}
    const isCount = (n) => Number.isInteger(n) && n >= 0
    if (typeof title !== 'string' || title.trim() === '' || !isCount(price) || !isCount(stock)) {
      return res.status(400).json({ error: 'title, price and stock are required' })
    }
    const { lastInsertRowid } = db
      .prepare('INSERT INTO book (title, price, stock) VALUES (?, ?, ?)')
      .run(title, price, stock)
    res.status(201).json({ id: Number(lastInsertRowid), title, price, stock })
  })
}
`,
}

async function main() {
  // 1) Clear old data (children before parents to satisfy foreign keys)
  await prisma.user_exercise.deleteMany()
  await prisma.testcase.deleteMany()
  await prisma.exercises.deleteMany()
  await prisma.files.deleteMany()
  await prisma.lectures.deleteMany()
  await prisma.course_member.deleteMany()
  await prisma.enrolls.deleteMany()
  await prisma.courses.deleteMany()
  await prisma.users.deleteMany()
  await prisma.faculty.deleteMany()

  // 2) Faculty
  const faculty = await prisma.faculty.create({
    data: { fac_name: 'Faculty of Information Technology' },
  })

  // 3) Users — TODO: replace with hashed passwords once auth is implemented
  const userData = (first: string, last: string, code: string, role: 'admin' | 'teacher' | 'ta' | 'student') => ({
    first_name: first,
    last_name: last,
    student_code: code,
    password: 'TODO_HASH',
    role,
    fac_id: faculty.id,
  })

  const admin = await prisma.users.create({ data: userData('Test', 'Admin', 'A0001', 'admin') })
  const teacher = await prisma.users.create({ data: userData('Test', 'Teacher', 'T0001', 'teacher') })
  const ta = await prisma.users.create({ data: userData('Test', 'Assistant', 'TA0001', 'ta') })
  const student = await prisma.users.create({ data: userData('Test', 'Student', '66000001', 'student') })

  // 4) Course, staff (course_member) and enrollment
  const course = await prisma.courses.create({
    data: {
      course_name: 'Server-Side Web Development',
      slug: '06016234',
      creator_id: teacher.id,
    },
  })

  await prisma.course_member.createMany({
    data: [
      { course_id: course.id, user_id: teacher.id, course_role: 'Teacher', status: 'accepted' },
      { course_id: course.id, user_id: ta.id, course_role: 'TA', status: 'accepted' },
    ],
  })

  await prisma.enrolls.createMany({
    data: [
      { user_id: teacher.id, course_id: course.id }, // kept from the previous seed
      { user_id: student.id, course_id: course.id },
    ],
  })

  // 5) Lectures + QUERY exercises
  const exerciseIds: number[] = []
  const exerciseByName = new Map<string, { id: number; deadline: Date | null }>()

  for (const lec of [...LECTURES, ...ADVANCED_LECTURES]) {
    const lecture = await prisma.lectures.create({
      data: {
        lecture_name: lec.lecture_name,
        lecture_week: lec.lecture_week,
        course_id: course.id,
      },
    })

    for (const ex of lec.exercises) {
      const s = scheduleFor(ex.exc_name)
      const created = await prisma.exercises.create({
        data: {
          ...ex,
          exc_engine: 'QUERY',
          exc_anwser_field: STARTER_CODE,
          exc_status: s.status ?? 'available',
          exc_type: s.type ?? 'practice',
          exc_deadline: s.deadline,
          lecture_id: lecture.id,
          author_id: teacher.id,
        },
      })
      exerciseIds.push(created.id)
      exerciseByName.set(ex.exc_name, { id: created.id, deadline: s.deadline })
    }
  }

  // 6) HTTP lectures + exercises + test cases
  let testcaseCount = 0

  for (const lec of HTTP_LECTURES) {
    const lecture = await prisma.lectures.create({
      data: {
        lecture_name: lec.lecture_name,
        lecture_week: lec.lecture_week,
        course_id: course.id,
      },
    })

    for (const ex of lec.exercises) {
      const { testcases, ...exercise } = ex
      const s = scheduleFor(ex.exc_name)
      const created = await prisma.exercises.create({
        data: {
          ...exercise,
          exc_engine: 'HTTP',
          exc_schema: BOOKSTORE_SCHEMA,
          exc_seed: BOOKSTORE_SEED,
          exc_solution: HTTP_SOLUTIONS[ex.exc_name] ?? '', // reference for students; the HTTP grader uses Testcase
          order_matters: true,
          exc_anwser_field: HTTP_STARTER_CODE,
          exc_status: s.status ?? 'available',
          exc_type: s.type ?? 'practice',
          exc_deadline: s.deadline,
          lecture_id: lecture.id,
          author_id: teacher.id,
        },
      })
      exerciseIds.push(created.id)
      exerciseByName.set(ex.exc_name, { id: created.id, deadline: s.deadline })

      await prisma.testcase.createMany({
        data: testcases.map((tc, i) => ({
          ...tc,
          sort_order: i + 1,
          exercise_id: created.id,
        })),
      })
      testcaseCount += testcases.length
    }
  }

  // 7) Sample submissions for the test student
  let submissionCount = 0

  for (const [name, attempts] of Object.entries(SUBMISSIONS)) {
    const target = exerciseByName.get(name)
    if (!target) throw new Error(`SUBMISSIONS refers to an unknown exercise: ${name}`)

    // never in the future and never after the deadline
    const anchor = Math.min(target.deadline?.getTime() ?? Date.now(), Date.now())

    await prisma.user_exercise.createMany({
      data: attempts.map((a, i) => {
        const at = new Date(anchor - a.hoursBeforeDeadline * HOUR)
        return {
          user_id: student.id,
          exercise_id: target.id,
          attempt_number: i + 1,
          score: a.score,
          verdict: a.verdict,
          status: a.verdict === 'ACCEPTED' ? ('complete' as const) : ('ongoing' as const),
          code: a.code,
          result: a.result,
          exec_time: a.execTime,
          created_at: at,
          graded_at: at,
        }
      }),
    })
    submissionCount += attempts.length
  }

  console.log('Seed completed')
  console.log({
    admin: admin.id,
    teacher: teacher.id,
    ta: ta.id,
    student: student.id,
    course: course.id,
    exercises: exerciseIds.length,
    testcases: testcaseCount,
    submissions: submissionCount,
  })
  console.log(`.env → DEV_USER_ID=${student.id}   (Exercises page: /courses/${course.id}/exercises)`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())