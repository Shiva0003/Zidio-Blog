const mongoose = require('mongoose');
const User = require('../models/User');
const BlogPost = require('../models/BlogPost');
const Comment = require('../models/Comment');
require('dotenv').config();

const samplePosts = [
    {
        title: "Getting Started with Node.js and Express",
        content: `<h2>Introduction to Node.js</h2>
        <p>Node.js has revolutionized server-side development by bringing JavaScript to the backend. In this comprehensive guide, we'll explore how to build robust web applications using Node.js and Express.js.</p>

        <h3>Why Choose Node.js?</h3>
        <ul>
            <li><strong>JavaScript Everywhere:</strong> Use the same language for both frontend and backend</li>
            <li><strong>High Performance:</strong> Built on Chrome's V8 engine with event-driven architecture</li>
            <li><strong>Rich Ecosystem:</strong> NPM provides access to thousands of packages</li>
            <li><strong>Scalability:</strong> Perfect for building scalable network applications</li>
        </ul>

        <h3>Setting Up Your First Express Application</h3>
        <p>Let's start by creating a basic Express server:</p>

        <pre><code>const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => {
    res.send('Hello World!');
});

app.listen(port, () => {
    console.log(\`Server running at http://localhost:\${port}\`);
});
</code></pre>

        <p>This simple example demonstrates the power and simplicity of Express.js for web development.</p>

        <h3>Next Steps</h3>
        <p>In future posts, we'll dive deeper into middleware, routing, database integration, and deployment strategies. Stay tuned!</p>`,
        excerpt: "Learn how to build powerful web applications with Node.js and Express.js in this beginner-friendly guide.",
        category: "Technology",
        tags: ["nodejs", "express", "javascript", "backend", "tutorial"],
        status: "published",
        publishDate: new Date("2024-01-15")
    },
    {
        title: "The Art of Clean Code: Best Practices for Developers",
        content: `<h2>Why Clean Code Matters</h2>
        <p>Writing clean code is not just about making your code work—it's about making it maintainable, readable, and scalable. As developers, we spend more time reading code than writing it, so clarity is paramount.</p>

        <blockquote>
            <p>"Any fool can write code that a computer can understand. Good programmers write code that humans can understand." - Martin Fowler</p>
        </blockquote>

        <h3>Key Principles of Clean Code</h3>

        <h4>1. Meaningful Names</h4>
        <p>Choose names that reveal intent and make your code self-documenting:</p>
        <pre><code>// Bad
const d = new Date();
const u = users.filter(u => u.age > 18);

// Good
const currentDate = new Date();
const adultUsers = users.filter(user => user.age > 18);
</code></pre>

        <h4>2. Functions Should Do One Thing</h4>
        <p>Keep your functions small and focused on a single responsibility:</p>
        <pre><code>// Bad
function processUserData(user) {
    // validate user
    // save to database  
    // send email
    // log activity
}

// Good
function validateUser(user) { /* ... */ }
function saveUser(user) { /* ... */ }
function sendWelcomeEmail(user) { /* ... */ }
function logUserActivity(user) { /* ... */ }
</code></pre>

        <h3>Practical Tips for Everyday Coding</h3>
        <ul>
            <li>Use consistent formatting and indentation</li>
            <li>Write comments that explain "why," not "what"</li>
            <li>Avoid deep nesting—consider early returns</li>
            <li>Refactor regularly to improve code quality</li>
            <li>Use meaningful variable and function names</li>
        </ul>

        <p>Remember, clean code is not written in the first attempt. It's the result of continuous refactoring and improvement. Start with working code, then make it clean.</p>`,
        excerpt: "Discover the essential principles of writing clean, maintainable code that your future self (and your team) will thank you for.",
        category: "Education",
        tags: ["clean-code", "best-practices", "programming", "development", "quality"],
        status: "published",
        publishDate: new Date("2024-02-01")
    },
    {
        title: "Building RESTful APIs: A Complete Guide",
        content: `<h2>Understanding REST Architecture</h2>
        <p>REST (Representational State Transfer) is an architectural style for designing networked applications. It's become the standard for web APIs due to its simplicity and scalability.</p>

        <h3>REST Principles</h3>
        <ol>
            <li><strong>Stateless:</strong> Each request contains all necessary information</li>
            <li><strong>Client-Server:</strong> Clear separation of concerns</li>
            <li><strong>Cacheable:</strong> Responses should be cacheable when possible</li>
            <li><strong>Uniform Interface:</strong> Consistent API design</li>
        </ol>

        <h3>HTTP Methods and Their Usage</h3>
        <table>
            <tr><th>Method</th><th>Purpose</th><th>Example</th></tr>
            <tr><td>GET</td><td>Retrieve data</td><td>GET /api/users/123</td></tr>
            <tr><td>POST</td><td>Create new resource</td><td>POST /api/users</td></tr>
            <tr><td>PUT</td><td>Update entire resource</td><td>PUT /api/users/123</td></tr>
            <tr><td>PATCH</td><td>Partial update</td><td>PATCH /api/users/123</td></tr>
            <tr><td>DELETE</td><td>Remove resource</td><td>DELETE /api/users/123</td></tr>
        </table>

        <h3>Status Codes You Should Know</h3>
        <ul>
            <li><strong>200 OK:</strong> Request successful</li>
            <li><strong>201 Created:</strong> Resource created successfully</li>
            <li><strong>400 Bad Request:</strong> Invalid request data</li>
            <li><strong>401 Unauthorized:</strong> Authentication required</li>
            <li><strong>404 Not Found:</strong> Resource doesn't exist</li>
            <li><strong>500 Internal Server Error:</strong> Server-side error</li>
        </ul>

        <h3>Building Your First REST API</h3>
        <p>Here's a simple example using Express.js:</p>

        <pre><code>const express = require('express');
const app = express();

app.use(express.json());

// GET all users
app.get('/api/users', (req, res) => {
    res.json({ users: [] });
});

// GET single user
app.get('/api/users/:id', (req, res) => {
    const userId = req.params.id;
    res.json({ user: { id: userId } });
});

// POST create user
app.post('/api/users', (req, res) => {
    const userData = req.body;
    res.status(201).json({ user: userData });
});

app.listen(3000, () => {
    console.log('API server running on port 3000');
});
</code></pre>

        <h3>Best Practices</h3>
        <ul>
            <li>Use nouns for resource names, not verbs</li>
            <li>Implement proper error handling</li>
            <li>Version your API (e.g., /api/v1/users)</li>
            <li>Use consistent response formats</li>
            <li>Implement authentication and authorization</li>
            <li>Document your API thoroughly</li>
        </ul>

        <p>Building great APIs takes practice, but following these principles will set you on the right path!</p>`,
        excerpt: "Learn how to design and build RESTful APIs that are scalable, maintainable, and follow industry best practices.",
        category: "Technology",
        tags: ["api", "rest", "backend", "web-development", "express"],
        status: "published",
        publishDate: new Date("2024-02-10")
    },
    {
        title: "My Journey as a Full-Stack Developer",
        content: `<h2>How It All Started</h2>
        <p>Like many developers, my journey into programming began with curiosity. I still remember the first time I wrote "Hello, World!" and felt the magic of making a computer do exactly what I wanted it to do.</p>

        <h3>The Learning Phase</h3>
        <p>My path wasn't linear. I started with HTML and CSS, creating basic websites that looked terrible but filled me with pride. Then came JavaScript, and suddenly the web came alive. Here's what I learned along the way:</p>

        <h4>Frontend Foundations</h4>
        <ul>
            <li><strong>HTML/CSS:</strong> The building blocks of the web</li>
            <li><strong>JavaScript:</strong> Bringing interactivity to life</li>
            <li><strong>React:</strong> Component-based architecture that changed everything</li>
            <li><strong>CSS Frameworks:</strong> Bootstrap, Tailwind, and custom solutions</li>
        </ul>

        <h4>Backend Adventures</h4>
        <p>Moving to the backend was intimidating at first. Server-side logic, databases, authentication—it all seemed overwhelming. But breaking it down into smaller pieces made it manageable:</p>

        <ul>
            <li><strong>Node.js:</strong> JavaScript everywhere philosophy</li>
            <li><strong>Express.js:</strong> Simple yet powerful web framework</li>
            <li><strong>Databases:</strong> From SQL to NoSQL (MongoDB became my favorite)</li>
            <li><strong>APIs:</strong> The glue that connects everything</li>
        </ul>

        <h3>Challenges and Breakthroughs</h3>
        <p>Every developer faces challenges. Mine came in waves:</p>

        <blockquote>
            <p>"The biggest breakthrough came when I stopped trying to learn everything at once and focused on building real projects."</p>
        </blockquote>

        <p>My first full-stack project was a simple todo app. It wasn't revolutionary, but it taught me how all the pieces fit together. From there, I built:</p>

        <ol>
            <li>A personal portfolio website</li>
            <li>A blog platform (like this one!)</li>
            <li>An e-commerce site</li>
            <li>A social media dashboard</li>
        </ol>

        <h3>Current Focus and Future Goals</h3>
        <p>Today, I'm pursuing my MCA and constantly learning new technologies. My current focus areas include:</p>

        <ul>
            <li><strong>Advanced React patterns</strong> and performance optimization</li>
            <li><strong>Microservices architecture</strong> for scalable applications</li>
            <li><strong>DevOps practices</strong> and CI/CD pipelines</li>
            <li><strong>Data structures and algorithms</strong> for better problem-solving</li>
        </ul>

        <h3>Advice for Aspiring Developers</h3>
        <p>If you're just starting your journey, here's my advice:</p>

        <ul>
            <li><strong>Start building projects immediately</strong> - Don't wait until you feel "ready"</li>
            <li><strong>Learn by doing</strong> - Tutorials are great, but building is better</li>
            <li><strong>Join communities</strong> - GitHub, Stack Overflow, Discord servers</li>
            <li><strong>Don't compare yourself to others</strong> - Everyone's journey is different</li>
            <li><strong>Stay curious</strong> - Technology evolves rapidly, embrace lifelong learning</li>
        </ul>

        <p>The journey of a thousand miles begins with a single step. What will your first step be?</p>`,
        excerpt: "Follow my journey from curious beginner to aspiring full-stack developer, including lessons learned, challenges faced, and advice for newcomers.",
        category: "Lifestyle",
        tags: ["journey", "career", "full-stack", "learning", "personal"],
        status: "published",
        publishDate: new Date("2024-02-15")
    },
    {
        title: "Database Design Patterns and Best Practices",
        content: `<h2>Introduction to Database Design</h2>
        <p>Good database design is the foundation of any successful application. Whether you're using SQL or NoSQL, understanding design patterns and best practices will save you countless hours of debugging and refactoring.</p>

        <h3>Fundamental Design Principles</h3>

        <h4>1. Normalization (SQL Databases)</h4>
        <p>Normalization eliminates data redundancy and ensures data integrity:</p>

        <ul>
            <li><strong>First Normal Form (1NF):</strong> Eliminate repeating groups</li>
            <li><strong>Second Normal Form (2NF):</strong> Remove partial dependencies</li>
            <li><strong>Third Normal Form (3NF):</strong> Eliminate transitive dependencies</li>
        </ul>

        <p>Example of normalization:</p>
        <pre><code>-- Before normalization (0NF)
CREATE TABLE orders (
    order_id INT,
    customer_name VARCHAR(100),
    customer_email VARCHAR(100),
    product1 VARCHAR(100),
    product2 VARCHAR(100),
    product3 VARCHAR(100)
);

-- After normalization (3NF)
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100)
);

CREATE TABLE products (
    product_id INT PRIMARY KEY,
    name VARCHAR(100),
    price DECIMAL(10,2)
);

CREATE TABLE orders (
    order_id INT PRIMARY KEY,
    customer_id INT,
    order_date TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_items (
    order_id INT,
    product_id INT,
    quantity INT,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (product_id) REFERENCES products(product_id)
);
</code></pre>

        <h4>2. Denormalization (When Appropriate)</h4>
        <p>Sometimes, you need to denormalize for performance reasons:</p>

        <ul>
            <li>Read-heavy applications</li>
            <li>Reporting and analytics</li>
            <li>Caching frequently accessed data</li>
        </ul>

        <h3>NoSQL Design Patterns</h3>

        <h4>Document Databases (MongoDB)</h4>
        <p>Document databases excel at storing related data together:</p>

        <pre><code>// Blog post with embedded comments
{
    "_id": ObjectId("..."),
    "title": "Database Design Patterns",
    "author": {
        "name": "Shivam Verma",
        "email": "shivam@example.com"
    },
    "content": "...",
    "tags": ["database", "design", "nosql"],
    "comments": [
        {
            "author": "John Doe",
            "content": "Great article!",
            "date": ISODate("2024-02-20")
        }
    ],
    "createdAt": ISODate("2024-02-20")
}
</code></pre>

        <h3>Common Anti-Patterns to Avoid</h3>

        <ol>
            <li><strong>God Objects:</strong> Storing everything in one massive table/document</li>
            <li><strong>Lack of Indexing:</strong> Queries become slow as data grows</li>
            <li><strong>Premature Optimization:</strong> Over-engineering before understanding requirements</li>
            <li><strong>Ignoring Data Types:</strong> Using VARCHAR for everything</li>
            <li><strong>No Backup Strategy:</strong> Data loss is inevitable without backups</li>
        </ol>

        <h3>Performance Optimization Tips</h3>

        <h4>Indexing Strategies</h4>
        <pre><code>-- SQL indexing examples
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_post_author_date ON posts(author_id, created_date);

// MongoDB indexing
db.posts.createIndex({ "author.email": 1 });
db.posts.createIndex({ "tags": 1, "publishDate": -1 });
</code></pre>

        <h4>Query Optimization</h4>
        <ul>
            <li>Use EXPLAIN/EXPLAIN PLAN to analyze queries</li>
            <li>Avoid N+1 query problems</li>
            <li>Use connection pooling</li>
            <li>Implement proper caching strategies</li>
        </ul>

        <h3>Schema Evolution</h3>
        <p>Databases evolve with your application. Plan for change:</p>

        <ul>
            <li>Use database migrations</li>
            <li>Version your schema changes</li>
            <li>Consider backward compatibility</li>
            <li>Test migrations on production-like data</li>
        </ul>

        <h3>Conclusion</h3>
        <p>Great database design is both an art and a science. It requires understanding your data, your access patterns, and your scalability requirements. Start with good principles, but be prepared to adapt as your needs evolve.</p>`,
        excerpt: "Master database design with proven patterns and best practices for both SQL and NoSQL databases, including optimization techniques and common pitfalls to avoid.",
        category: "Technology",
        tags: ["database", "design", "sql", "nosql", "mongodb", "performance"],
        status: "published",
        publishDate: new Date("2024-02-20")
    }
];

async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/shivam-blog', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('📦 Connected to MongoDB');

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await BlogPost.deleteMany({});
        await Comment.deleteMany({});

        // Create admin user
        console.log('👤 Creating admin user...');
        const adminUser = new User({
            username: process.env.DEFAULT_ADMIN_USERNAME || 'admin',
            email: process.env.DEFAULT_ADMIN_EMAIL || 'admin@shivamblog.com',
            password: process.env.DEFAULT_ADMIN_PASSWORD || 'admin123',
            firstName: 'Shivam',
            lastName: 'Verma',
            role: 'admin',
            bio: 'Full-stack developer and tech enthusiast. Currently pursuing MCA and sharing knowledge through this blog.',
            website: 'https://shivamblog.com'
        });

        await adminUser.save();
        console.log('✅ Admin user created successfully');

        // Create author user
        console.log('✍️  Creating author user...');
        const authorUser = new User({
            username: 'shivam',
            email: 'shivam@example.com',
            password: 'password123',
            firstName: 'Shivam',
            lastName: 'Verma',
            role: 'author',
            bio: 'Passionate about technology and sharing knowledge with the developer community.',
            website: 'https://github.com/shivam'
        });

        await authorUser.save();
        console.log('✅ Author user created successfully');

        // Create sample blog posts
        console.log('📝 Creating sample blog posts...');
        for (const postData of samplePosts) {
            const post = new BlogPost({
                ...postData,
                author: authorUser._id
            });

            await post.save();
            console.log(`✅ Created post: "${post.title}"`);
        }

        // Create sample comments
        console.log('💬 Creating sample comments...');
        const posts = await BlogPost.find({ status: 'published' }).limit(3);

        const sampleComments = [
            {
                content: "Great article! This really helped me understand the concepts better. Looking forward to more content like this.",
                author: {
                    name: "John Doe",
                    email: "john@example.com",
                    website: "https://johndoe.dev"
                }
            },
            {
                content: "Thanks for sharing your knowledge. The examples are very clear and well-explained.",
                author: {
                    name: "Jane Smith",
                    email: "jane@example.com"
                }
            },
            {
                content: "This is exactly what I was looking for! Bookmarking this for future reference.",
                author: {
                    name: "Mike Johnson",
                    email: "mike@example.com"
                }
            }
        ];

        for (const post of posts) {
            for (const commentData of sampleComments) {
                const comment = new Comment({
                    ...commentData,
                    blogPost: post._id,
                    isApproved: true,
                    ipAddress: '127.0.0.1',
                    userAgent: 'Seed Script'
                });

                await comment.save();

                // Add comment to post
                post.comments.push(comment._id);
            }

            await post.save();
        }

        console.log('✅ Sample comments created successfully');

        // Display summary
        const userCount = await User.countDocuments();
        const postCount = await BlogPost.countDocuments();
        const commentCount = await Comment.countDocuments();

        console.log('\n🎉 Database seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   👥 Users: ${userCount}`);
        console.log(`   📝 Blog Posts: ${postCount}`);
        console.log(`   💬 Comments: ${commentCount}`);
        console.log('\n🔐 Admin Login Credentials:');
        console.log(`   Email: ${adminUser.email}`);
        console.log(`   Password: ${process.env.DEFAULT_ADMIN_PASSWORD || 'admin123'}`);
        console.log('\n🌐 Start the server with: npm run dev');
        console.log('   Then visit: http://localhost:3000');

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        process.exit(0);
    }
}

seedDatabase();
