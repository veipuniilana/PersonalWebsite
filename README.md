# Personal Website

A modern personal website built with Node.js, Express, MongoDB, and Bootstrap. Features include a personal description section, social media links, and a full blog system with CRUD operations.

## Features

- **Personal Profile**: Beautiful home page with personal description and profile section
- **Social Media Integration**: Links to GitHub, LinkedIn, Twitter, Instagram, Facebook, and Email
- **Blog System**: Full-featured blog with:
  - Create, Read, Update, Delete (CRUD) operations
  - Blog post listing page
  - Individual blog post pages
  - Tags and metadata
  - View counter
  - Social sharing functionality
- **Responsive Design**: Mobile-friendly design using Bootstrap 5
- **Modern UI**: Clean and professional interface with smooth animations

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **UI Framework**: Bootstrap 5
- **Icons**: Bootstrap Icons

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm (comes with Node.js)

## Installation

1. **Navigate to the project directory**
   ```bash
   cd /Users/veipuniilana/Documents/Personal/PersonalWebsite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/personalwebsite
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=your-secure-password-here
   SESSION_SECRET=your-random-secret-key-here
   ```
   
   **Important**: 
   - Change `ADMIN_USERNAME` and `ADMIN_PASSWORD` to your desired login credentials
   - Change `SESSION_SECRET` to a random string (for session security)
   - For MongoDB Atlas (cloud), use:
     ```env
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/personalwebsite
     ```

4. **Start MongoDB** (if using local MongoDB)
   
   On macOS:
   ```bash
   brew services start mongodb-community
   ```
   
   On Linux:
   ```bash
   sudo systemctl start mongod
   ```
   
   On Windows:
   ```bash
   net start MongoDB
   ```

5. **Start the server**
   ```bash
   npm start
   ```
   
   For development with auto-reload:
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:3000`

## Project Structure

```
PersonalWebsite/
├── server.js              # Express server and API routes
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables (create this)
├── .gitignore            # Git ignore file
├── README.md             # This file
└── public/               # Static files
    ├── index.html        # Home page
    ├── blog.html         # Blog listing page
    ├── blog-post.html    # Individual blog post page
    ├── css/
    │   └── style.css     # Custom styles
    └── js/
        ├── main.js       # Home page JavaScript
        ├── blog.js       # Blog listing JavaScript
        └── blog-post.js  # Blog post JavaScript
```

## API Endpoints

### Blog Posts

- `GET /api/posts` - Get all blog posts
- `GET /api/posts/:id` - Get a single blog post by ID
- `POST /api/posts` - Create a new blog post
- `PUT /api/posts/:id` - Update a blog post
- `DELETE /api/posts/:id` - Delete a blog post

### Example API Usage

**Create a blog post:**
```javascript
POST /api/posts
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post...",
  "excerpt": "Short description",
  "author": "Your Name",
  "tags": ["web development", "javascript"]
}
```

## Customization

### Update Personal Information

1. **Home Page** (`public/index.html`):
   - Update the name in the hero section
   - Modify the personal description
   - Update social media links with your actual profiles

2. **Social Media Links** (`public/index.html`):
   - Replace `yourusername` with your actual social media usernames
   - Update email address
   - Add or remove social media platforms as needed

3. **Navigation Brand** (`public/index.html`, `public/blog.html`, `public/blog-post.html`):
   - Change "My Personal Website" to your preferred site name

### Styling

- Customize colors in `public/css/style.css` (CSS variables at the top)
- Modify Bootstrap theme by changing Bootstrap CDN link
- Adjust spacing, fonts, and animations in `style.css`

## Usage

### For Visitors (Public Access):
1. **View Home Page**: Navigate to `http://localhost:3000`
2. **View Blog**: Click "Blog" in navigation or go to `http://localhost:3000/blog`
3. **View Posts**: Click "Read More" or "Read" on any blog post
4. **View Photos**: Browse the photo gallery on the home page
5. **Share Post**: Use the share buttons on individual blog post pages

### For Admin (You):
1. **Login**: Click "Login" in the navigation bar
2. **Enter Credentials**: Use your admin username and password (set in `.env` file)
3. **Add Blog Post**: After logging in, click "Add New Post" button on the blog page
4. **Add Photos**: After logging in, click "Add Photo" button in the photo gallery section
5. **Edit/Delete**: Edit and delete buttons will appear for blog posts and photos
6. **Logout**: Click "Logout" in the navigation bar when done

**Note**: Only authenticated users can add, edit, or delete content. All visitors can view blog posts and photos.

## Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running (if using local installation)
- Check your `MONGODB_URI` in `.env` file
- Verify MongoDB connection string format
- For MongoDB Atlas, ensure your IP is whitelisted

### Port Already in Use

- Change the `PORT` in `.env` file
- Or kill the process using the port:
  ```bash
  # Find process
  lsof -i :3000
  # Kill process (replace PID)
  kill -9 PID
  ```

### Dependencies Issues

- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

## License

This project is open source and available under the MIT License.

## Support

For issues or questions, please check the code comments or create an issue in your repository.
