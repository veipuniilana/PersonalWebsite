const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/personalwebsite';

// Blog Post Schema (same as in server.js)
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

// Sample blog post data
const samplePost = {
  title: "Welcome to My Blog",
  content: `This is my first blog post! I'm excited to share my thoughts, experiences, and insights with you.

In this space, I'll be writing about:
- My journey as a developer
- Interesting projects I'm working on
- Things I'm learning
- Personal experiences and reflections

I hope you find these posts interesting and helpful. Feel free to reach out if you have any questions or want to discuss anything!

Stay tuned for more content coming soon.`,
  excerpt: "Welcome to my blog! I'm excited to share my thoughts, experiences, and insights with you.",
  author: "Veipunii Lana",
  tags: ["welcome", "introduction", "blog"]
};

async function addBlogPost() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Create the blog post
    const post = new BlogPost(samplePost);
    await post.save();
    console.log('Blog post created successfully!');
    console.log('Post ID:', post._id);
    console.log('Title:', post.title);

    // Close connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error adding blog post:', error);
    process.exit(1);
  }
}

// Run the function
addBlogPost();

