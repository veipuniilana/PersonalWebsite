# Deployment Guide - Free Hosting & Domain

This guide will help you deploy your personal website for free using Render (hosting) and MongoDB Atlas (database).

## Step 1: Set Up MongoDB Atlas (Free Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a new cluster (choose the FREE tier)
4. Create a database user:
   - Go to "Database Access" → "Add New Database User"
   - Choose "Password" authentication
   - Create username and password (save these!)
5. Whitelist your IP:
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0) for simplicity
6. Get your connection string:
   - Go to "Database" → "Connect" → "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Replace `<password>` with your database user password
   - Replace `<dbname>` with `personalwebsite` or your preferred database name
   - Example: `mongodb+srv://admin:yourpassword@cluster0.xxxxx.mongodb.net/personalwebsite?retryWrites=true&w=majority`

## Step 2: Deploy to Render (Free Hosting)

### Option A: Deploy via GitHub (Recommended)

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Create Render Account:**
   - Go to [Render](https://render.com)
   - Sign up with your GitHub account

3. **Create a Web Service:**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name:** veipunii-lana-website (or your choice)
     - **Environment:** Node
     - **Build Command:** `npm install`
     - **Start Command:** `npm start`
     - **Plan:** Free

4. **Add Environment Variables in Render:**
   - Go to your service → "Environment"
   - Add these variables:
     ```
     MONGODB_URI=your_mongodb_atlas_connection_string
     SESSION_SECRET=generate_a_random_string_here
     ADMIN_USERNAME=admin
     ADMIN_PASSWORD=your_secure_password
     VERIFIED_EMAIL=veipuniilana@gmail.com
     NODE_ENV=production
     ```
   - For SESSION_SECRET, generate a random string (you can use: `openssl rand -hex 32`)

5. **Deploy:**
   - Click "Create Web Service"
   - Render will automatically deploy your app
   - Your site will be available at: `https://your-app-name.onrender.com`

### Option B: Deploy via Render CLI

1. Install Render CLI: `npm install -g render-cli`
2. Login: `render login`
3. Deploy: `render deploy`

## Step 3: Get a Free Domain

### Option 1: Free Subdomain from Render
- Render provides a free subdomain: `your-app-name.onrender.com`
- This is already available after deployment

### Option 2: Free Domain from Freenom (Not Recommended for Production)
1. Go to [Freenom](https://www.freenom.com)
2. Search for a free domain (.tk, .ml, .ga, .cf)
3. Register and point it to your Render URL

### Option 3: Use a Custom Domain (Recommended)
- Purchase a domain from Namecheap, GoDaddy, or Google Domains (~$10-15/year)
- Point it to your Render service:
  - In Render: Go to your service → "Settings" → "Custom Domains"
  - Add your domain
  - Update DNS records as instructed

## Step 4: Configure Custom Domain in Render

1. In Render dashboard, go to your service
2. Click "Settings" → "Custom Domains"
3. Add your domain
4. Render will provide DNS records to add to your domain registrar
5. Wait for DNS propagation (can take up to 48 hours)

## Step 5: Update Environment Variables

Make sure all environment variables are set in Render:
- `MONGODB_URI` - Your MongoDB Atlas connection string
- `SESSION_SECRET` - A random secret string
- `ADMIN_USERNAME` - Your admin username
- `ADMIN_PASSWORD` - Your secure password
- `VERIFIED_EMAIL` - veipuniilana@gmail.com
- `NODE_ENV` - production

## Alternative Free Hosting Options

### Railway
1. Go to [Railway](https://railway.app)
2. Sign up with GitHub
3. Create new project → Deploy from GitHub
4. Add environment variables
5. Get free subdomain: `your-app.up.railway.app`

### Fly.io
1. Install Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Login: `fly auth login`
3. Launch: `fly launch`
4. Get free subdomain: `your-app.fly.dev`

## Important Notes

1. **Free tier limitations:**
   - Render free tier: Service spins down after 15 minutes of inactivity (first request may be slow)
   - MongoDB Atlas free tier: 512MB storage, shared resources

2. **Session Storage:**
   - Current setup uses in-memory sessions (lost on restart)
   - For production, consider using MongoDB session store or Redis

3. **File Uploads:**
   - Images are stored locally in `public/images/`
   - Consider using cloud storage (AWS S3, Cloudinary) for production

4. **Security:**
   - Change default admin credentials
   - Use strong passwords
   - Keep environment variables secret

## Troubleshooting

- **MongoDB Connection Issues:** Check your connection string and IP whitelist
- **Build Failures:** Check build logs in Render dashboard
- **Environment Variables:** Ensure all are set correctly
- **Slow First Load:** Normal on free tier (service wakes up)

## Support

- Render Docs: https://render.com/docs
- MongoDB Atlas Docs: https://docs.atlas.mongodb.com
- Your app logs: Available in Render dashboard
