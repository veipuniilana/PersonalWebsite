const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const session = require('express-session');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-this-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true if using HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static files middleware (serve CSS, JS, images, etc.)
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css');
    } else if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

// Define routes after static middleware
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/blog', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'blog.html'));
});

app.get('/blog/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'blog-post.html'));
});

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.isAuthenticated && req.session.emailVerified) {
    return next();
  } else {
    return res.status(401).json({ error: 'Authentication and email verification required' });
  }
}

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/personalwebsite';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// Blog Post Schema
const blogPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  excerpt: {
    type: String,
    default: ''
  },
  author: {
    type: String,
    default: 'Admin'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  tags: [String],
  views: {
    type: Number,
    default: 0
  }
});

const BlogPost = mongoose.model('BlogPost', blogPostSchema);

// Photo Schema
const photoSchema = new mongoose.Schema({
  imagePath: {
    type: String,
    required: true
  },
  caption: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Photo = mongoose.model('Photo', photoSchema);

// Project Schema
const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  githubUrl: {
    type: String,
    default: ''
  },
  demoUrl: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'bi-code-slash' // Bootstrap icon class
  },
  layout: {
    type: String,
    enum: ['1', '2', '3'],
    default: '1' // Layout style (1, 2, or 3)
  },
  technologies: [String],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const Project = mongoose.model('Project', projectSchema);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, 'public', 'images');
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'photo-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Accept only image files
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Authentication Routes
app.post('/api/login', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
    const VERIFIED_EMAIL = process.env.VERIFIED_EMAIL || 'veipuniilana@gmail.com';

    // Check if all fields are provided
    if (!username || !password || !email) {
      return res.status(400).json({ error: 'Please provide username, password, and email' });
    }

    // Check username
    if (username !== ADMIN_USERNAME) {
      return res.status(401).json({ error: 'Invalid username' });
    }

    // Check password
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    // Verify email
    if (email.toLowerCase() !== VERIFIED_EMAIL.toLowerCase()) {
      return res.status(401).json({ error: `Email verification failed. Please use: ${VERIFIED_EMAIL}` });
    }

    // Set session data
    req.session.isAuthenticated = true;
    req.session.username = username;
    req.session.email = email;
    req.session.emailVerified = true;

    res.json({ success: true, message: 'Login successful and email verified' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Could not log out' });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

app.get('/api/auth/status', (req, res) => {
  res.json({
    isAuthenticated: req.session && req.session.isAuthenticated && req.session.emailVerified || false,
    username: req.session && req.session.username || null,
    email: req.session && req.session.email || null,
    emailVerified: req.session && req.session.emailVerified || false
  });
});


// API Routes - Get all blog posts
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await BlogPost.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Get single blog post
app.get('/api/posts/:id', async (req, res) => {
  try {
    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    // Increment views
    post.views += 1;
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Create blog post (Protected)
app.post('/api/posts', requireAuth, async (req, res) => {
  try {
    const { title, content, excerpt, author, tags } = req.body;
    const post = new BlogPost({
      title,
      content,
      excerpt: excerpt || content.substring(0, 150) + '...',
      author: author || 'Admin',
      tags: tags || [],
      updatedAt: Date.now()
    });
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API Routes - Update blog post (Protected)
app.put('/api/posts/:id', requireAuth, async (req, res) => {
  try {
    const { title, content, excerpt, tags } = req.body;
    const post = await BlogPost.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        excerpt,
        tags,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API Routes - Delete blog post (Protected)
app.delete('/api/posts/:id', requireAuth, async (req, res) => {
  try {
    const post = await BlogPost.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Get all photos
app.get('/api/photos', async (req, res) => {
  try {
    const photos = await Photo.find().sort({ createdAt: -1 });
    res.json(photos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Upload photo (Protected)
app.post('/api/photos', requireAuth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No photo file uploaded' });
    }

    const { caption } = req.body;
    const photo = new Photo({
      imagePath: '/images/' + req.file.filename,
      caption: caption || ''
    });
    await photo.save();
    res.status(201).json(photo);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API Routes - Delete photo (Protected)
app.delete('/api/photos/:id', requireAuth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) {
      return res.status(404).json({ error: 'Photo not found' });
    }

    // Delete the file from filesystem
    const filePath = path.join(__dirname, 'public', photo.imagePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Photo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Get all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes - Create project (Protected)
app.post('/api/projects', requireAuth, async (req, res) => {
  try {
    const { name, description, githubUrl, demoUrl, icon, layout, technologies } = req.body;
    const project = new Project({
      name,
      description,
      githubUrl: githubUrl || '',
      demoUrl: demoUrl || '',
      icon: icon || 'bi-code-slash',
      layout: layout || '1',
      technologies: technologies || [],
      updatedAt: Date.now()
    });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// API Routes - Delete project (Protected)
app.delete('/api/projects/:id', requireAuth, async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on port ${PORT}`);
});
