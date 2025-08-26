# 🚀 Shivam's Blog Website

A full-featured blog platform built with Node.js, Express, MongoDB, and modern frontend technologies. This project showcases a complete full-stack application with authentication, content management, and responsive design.

![Blog Website Preview](https://via.placeholder.com/800x400/2563eb/ffffff?text=Shivam%27s+Blog+Website)

## ✨ Features

### 🎨 Frontend
- **Modern Responsive Design** - Mobile-first approach with beautiful UI
- **Dark/Light Theme** - Toggle between themes with smooth transitions
- **Interactive Blog Interface** - Post listing, search, filtering, and pagination
- **Single Post View** - Full blog post display with comments and social sharing
- **User Authentication UI** - Login, register, and profile management
- **Contact Form** - Get in touch functionality
- **Progressive Web App** - Optimized for performance and user experience

### ⚙️ Backend
- **RESTful API** - Well-structured API endpoints following REST principles
- **User Authentication** - JWT-based auth with role-based access control
- **Blog Management** - CRUD operations for posts with rich text support
- **Comment System** - Nested comments with moderation capabilities
- **File Upload** - Image upload for featured images and avatars
- **Admin Dashboard** - Statistics, user management, and content moderation
- **Rate Limiting** - Protection against spam and abuse
- **Security** - Helmet.js, CORS, input validation, and more

### 👥 User Roles
- **Subscriber** - Can comment on posts and view content
- **Author** - Can create, edit, and manage their own blog posts
- **Admin** - Full access to user management, content moderation, and analytics

## 🛠️ Technology Stack

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Fast, minimal web framework
- **MongoDB** - NoSQL database for flexibility and scalability
- **Mongoose** - Elegant MongoDB object modeling
- **JWT** - JSON Web Tokens for secure authentication
- **Bcrypt** - Password hashing for security
- **Multer** - File upload handling
- **Helmet** - Security middleware
- **Express Validator** - Input validation and sanitization

### Frontend
- **HTML5** - Semantic markup with accessibility in mind
- **CSS3** - Modern styling with custom properties and animations
- **JavaScript (ES6+)** - Modern JavaScript with classes and modules
- **Responsive Design** - Mobile-first approach with CSS Grid and Flexbox
- **Progressive Enhancement** - Works without JavaScript, better with it

### Development Tools
- **Nodemon** - Development server with auto-reload
- **ESLint** - Code linting (optional setup)
- **Git** - Version control

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** - [Local installation](https://docs.mongodb.com/manual/installation/) or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **Git** - [Download here](https://git-scm.com/)

### Installation

1. **Clone or extract the project**
   ```bash
   # If you have git repository
   git clone <repository-url>
   cd shivam-blog-website

   # Or extract the ZIP file and navigate to the folder
   cd shivam-blog-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   # Copy environment variables
   cp .env.example .env

   # Edit .env file with your configurations
   # Required: MONGODB_URI and JWT_SECRET
   ```

4. **Database setup**
   ```bash
   # Seed the database with sample data
   npm run seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   ```
   http://localhost:3000
   ```

## 📊 Default Login Credentials

After running the seed script, you can login with:

### Admin Account
- **Email:** admin@shivamblog.com
- **Password:** admin123
- **Access:** Full admin dashboard and user management

### Author Account  
- **Email:** shivam@example.com
- **Password:** password123
- **Access:** Can create and manage blog posts

> ⚠️ **Important:** Change these passwords in production!

## 📁 Project Structure

```
shivam-blog-website/
├── models/                 # Database models
│   ├── User.js            # User model with authentication
│   ├── BlogPost.js        # Blog post model
│   └── Comment.js         # Comment model
├── routes/                # API routes
│   ├── auth.js           # Authentication routes
│   ├── blogs.js          # Blog post routes
│   ├── comments.js       # Comment routes
│   └── admin.js          # Admin routes
├── middleware/            # Express middleware
│   ├── auth.js           # Authentication middleware
│   └── upload.js         # File upload middleware
├── public/               # Static frontend files
│   ├── css/             # Stylesheets
│   ├── js/              # JavaScript files
│   ├── uploads/         # User uploaded files
│   └── index.html       # Main HTML file
├── utils/               # Utility scripts
│   └── seedData.js      # Database seeding script
├── server.js            # Main server file
├── package.json         # Dependencies and scripts
├── .env                 # Environment variables
└── README.md           # Project documentation
```

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development server with auto-reload
npm start            # Start production server

# Database
npm run seed         # Seed database with sample data

# Maintenance
npm install          # Install all dependencies
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/profile` - Get user profile
- `GET /api/auth/check` - Check authentication status

### Blog Posts
- `GET /api/blogs` - Get all published posts (with filtering)
- `GET /api/blogs/:slug` - Get single post by slug
- `POST /api/blogs` - Create new post (author/admin)
- `PUT /api/blogs/:id` - Update post (author/admin)
- `DELETE /api/blogs/:id` - Delete post (author/admin)
- `POST /api/blogs/:id/like` - Like a post

### Comments
- `GET /api/comments/post/:postId` - Get comments for a post
- `POST /api/comments` - Create new comment
- `PATCH /api/comments/:id/approve` - Approve comment (admin)
- `DELETE /api/comments/:id` - Delete comment (admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/posts` - All posts management
- `GET /api/admin/users` - User management
- `PATCH /api/admin/users/:id/role` - Update user role
- `DELETE /api/admin/users/:id` - Delete user

## 🎨 Customization

### Theming
The application supports both light and dark themes. You can customize colors by modifying CSS custom properties in `/public/css/main.css`:

```css
:root {
    --primary-color: #2563eb;
    --secondary-color: #64748b;
    /* Add more custom colors */
}
```

### Content
- Update site name and branding in `/public/index.html`
- Modify the hero section content
- Add your own social media links
- Update the about section with your information

### Features
- Enable/disable user registration
- Modify user roles and permissions
- Add new post categories
- Customize the comment system

## 🔒 Security Features

- **Password Hashing** - Using bcrypt with salt rounds
- **JWT Authentication** - Secure token-based auth
- **Input Validation** - Server-side validation for all inputs
- **Rate Limiting** - Protection against brute force attacks  
- **CORS Protection** - Configured for secure cross-origin requests
- **Helmet.js** - Sets various HTTP headers for security
- **XSS Protection** - Input sanitization and output encoding

## 🚀 Deployment

### Environment Variables for Production
```bash
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-super-secure-jwt-secret
PORT=3000
```

### Deployment Platforms
This application can be deployed on:
- **Heroku** - Easy deployment with git
- **DigitalOcean App Platform** - Scalable hosting
- **Vercel** - Optimized for Node.js applications
- **Railway** - Simple deployment with git
- **AWS/GCP/Azure** - Enterprise-grade hosting

### Production Checklist
- [ ] Change default admin passwords
- [ ] Set secure JWT_SECRET
- [ ] Configure production MongoDB
- [ ] Enable HTTPS
- [ ] Set up backup strategy
- [ ] Configure monitoring
- [ ] Optimize images and assets
- [ ] Enable compression

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

1. Fork the project
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ About the Developer

**Shivam Verma** - Full-stack developer and tech enthusiast

- **Portfolio:** [Coming Soon]
- **LinkedIn:** [Connect with me]
- **Email:** shivam.verma@email.com
- **GitHub:** [View my projects]

Currently pursuing Master of Computer Applications (MCA) and passionate about creating innovative web solutions and sharing knowledge with the developer community.

## 📞 Support

If you encounter any issues or have questions:

1. Check the existing documentation
2. Look at the sample data and code comments
3. Create an issue with detailed description
4. Contact me via email for urgent matters

## 🎯 Future Enhancements

- [ ] **Rich Text Editor** - WYSIWYG editor for post creation
- [ ] **Email Notifications** - Comment notifications and newsletters
- [ ] **Social Login** - Google/GitHub OAuth integration  
- [ ] **Advanced Analytics** - Detailed visitor and engagement stats
- [ ] **SEO Optimization** - Meta tags, sitemap, and schema markup
- [ ] **PWA Features** - Offline support and push notifications
- [ ] **Image Optimization** - Automatic resizing and compression
- [ ] **Search Enhancement** - Full-text search with filters
- [ ] **Multi-language** - Internationalization support
- [ ] **API Documentation** - Swagger/OpenAPI documentation

---

**⭐ If you found this project helpful, please give it a star!**

Built with ❤️ by Shivam Verma using Node.js, Express, MongoDB, and modern web technologies.
