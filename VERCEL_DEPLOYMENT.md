# 🚀 Deploying APSF Culture to Vercel

Complete guide to deploy your application to Vercel with PostgreSQL (Neon).

## ✅ Prerequisites

- ✅ Vercel account (free): https://vercel.com/signup
- ✅ Neon database running
- ✅ Schema tables created in Neon
- ✅ GitHub account (optional but recommended)

## 📋 Deployment Steps

### Method 1: Deploy from GitHub (Recommended)

#### 1. Push to GitHub

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - APSF Culture app with PostgreSQL"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/apsf-culture.git
git branch -M main
git push -u origin main
```

#### 2. Import to Vercel

1. Go to https://vercel.com/new
2. Click **"Import Git Repository"**
3. Select your `apsf-culture` repository
4. Configure your project:
   - **Framework Preset**: Other
   - **Root Directory**: `./` (leave as default)
   - **Build Command**: Leave empty or `npm install`
   - **Output Directory**: Leave empty

#### 3. Configure Environment Variables

Click **"Environment Variables"** and add:

```
DATABASE_URL = postgresql://neondb_owner:npg_cDuY9k0QnTPq@ep-wild-bird-agmy6qx7-pooler.c-2.eu-central-1.aws.neon.tech/neondb?sslmode=require

JWT_SECRET = votre-cle-secrete-tres-longue-et-aleatoire-ici

NODE_ENV = production
```

⚠️ **Important**: Use your actual Neon connection string!

#### 4. Deploy

Click **"Deploy"** and wait 1-2 minutes.

---

### Method 2: Deploy with Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? Select your account
# - Link to existing project? No
# - What's your project's name? apsf-culture
# - In which directory is your code located? ./

# Add environment variables
vercel env add DATABASE_URL
# Paste your connection string when prompted

vercel env add JWT_SECRET
# Paste your JWT secret

# Deploy to production
vercel --prod
```

---

## 🔧 Post-Deployment Configuration

### 1. Update Frontend URLs

After deployment, Vercel will give you a URL like: `https://apsf-culture.vercel.app`

You need to update the API URLs in your frontend files:

**Files to update:**
- `signup.html` (line with `const API_URL`)
- `login.html` (line with `const API_URL`)
- `dashboard.html` (line with `const API_URL`)
- `register-child.html` (line with `const API_URL`)
- `admin-login.html` (line with `const API_URL`)
- `admin-dashboard.html` (line with `const API_URL`)

Change from:
```javascript
const API_URL = 'http://localhost:5000/api';
```

To:
```javascript
const API_URL = 'https://your-project.vercel.app/api';
```

Or use environment detection:
```javascript
const API_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : 'https://your-project.vercel.app/api';
```

After updating, push to GitHub and Vercel will auto-redeploy.

### 2. Create Admin User

Use the Neon SQL Editor to create an admin:

```sql
-- First, register a normal account through the website
-- Then upgrade it to admin:
UPDATE parents SET role = 'admin' WHERE email = 'your-email@example.com';
```

### 3. Test Your Deployment

1. **Health Check**: Visit `https://your-project.vercel.app/api/health`
2. **Home Page**: Visit `https://your-project.vercel.app/apsf.html`
3. **Register**: Create a test parent account
4. **Add Child**: Register a test child
5. **Admin Login**: Login at `/admin-login.html`

---

## 🛠️ Vercel Configuration Explained

### vercel.json

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server.js"
    },
    {
      "src": "/(.*\\.(html|css|js|png|jpg|jpeg|gif|svg|ico|json))",
      "dest": "/$1"
    },
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

**What this does:**
- **builds**: Tells Vercel to build `server.js` as a Node.js serverless function
- **routes**:
  - API calls → server.js
  - Static files (HTML, CSS, images) → served directly
  - Everything else → server.js (for the root route)

---

## ⚠️ Important Notes

### File Size Limits

Vercel serverless functions have a **4.5MB** limit. If your base64 photos are too large:

**Solution**: Update the schema to store photo URLs instead:
```javascript
// Instead of storing base64, use a service like:
// - Cloudinary (free tier)
// - Vercel Blob Storage
// - AWS S3
```

### Cold Starts

Serverless functions may have a ~1-2 second delay on first request after inactivity. This is normal.

### Connection Pooling

The current setup uses `pg` Pool which is fine for Vercel. The connection pool will be reused across requests.

---

## 📊 Monitoring & Logs

### View Logs

1. Go to your project in Vercel dashboard
2. Click **"Deployments"**
3. Click on the latest deployment
4. Click **"Functions"** tab
5. Click on any function to see logs

### Check Database

1. Go to Neon Console
2. Click **"Monitoring"** to see database activity
3. Check **"Queries"** tab for slow queries

---

## 🔄 Continuous Deployment

Every time you push to your GitHub repository:
1. Vercel automatically detects the change
2. Builds and deploys your app
3. Updates live site in ~1-2 minutes

You'll get notifications for:
- ✅ Successful deployments
- ❌ Failed builds
- 📱 Via email or Slack

---

## 🐛 Troubleshooting

### Error: "Cannot connect to database"

- Check your DATABASE_URL in Vercel environment variables
- Ensure Neon database is running
- Verify SSL mode is set: `?sslmode=require`

### Error: "413 Payload Too Large"

- Base64 photos too large
- Increase body limit or use external storage

### Error: "Function execution timed out"

- Vercel free tier has 10-second timeout
- Optimize slow queries
- Consider upgrading to Pro plan

### Static files not loading

- Check file paths are correct
- Files must be in project root
- Case-sensitive on Linux servers

---

## 🎯 Custom Domain (Optional)

### Add Your Own Domain

1. Go to project settings in Vercel
2. Click **"Domains"**
3. Add your domain (e.g., `apsf-culture.fr`)
4. Follow DNS configuration instructions
5. Wait 24-48h for DNS propagation

---

## 💰 Pricing

### Vercel Free Tier (Hobby)
- ✅ Unlimited deployments
- ✅ 100GB bandwidth/month
- ✅ Automatic SSL
- ✅ Perfect for this project

### Neon Free Tier
- ✅ 0.5GB storage
- ✅ 100 hours compute/month
- ✅ Auto-scaling
- ✅ More than enough for small associations

---

## 🎉 Success Checklist

- [ ] Code pushed to GitHub
- [ ] Project imported to Vercel
- [ ] Environment variables set
- [ ] First deployment successful
- [ ] Schema created in Neon
- [ ] Frontend URLs updated
- [ ] Health check passes
- [ ] Can register parent account
- [ ] Can add child
- [ ] Admin account created
- [ ] Admin dashboard works
- [ ] Exports work (Excel/PDF/WhatsApp)

---

## 📚 Useful Links

- **Vercel Documentation**: https://vercel.com/docs
- **Neon Documentation**: https://neon.tech/docs
- **Your Project Dashboard**: https://vercel.com/dashboard
- **Neon Console**: https://console.neon.tech

---

## 🆘 Getting Help

If you encounter issues:

1. Check Vercel deployment logs
2. Check Neon query logs
3. Test API endpoints with Postman
4. Check browser console for frontend errors

**Common issue**: If photos don't upload, check the 50MB limit in server.js:
```javascript
app.use(express.json({ limit: '50mb' }));
```

---

## 🔐 Security Best Practices

Before going live:

1. ✅ Change JWT_SECRET to a strong random value
2. ✅ Don't commit .env file to GitHub
3. ✅ Set all environment variables in Vercel dashboard
4. ✅ Enable Vercel password protection (Settings → Environment → Preview)
5. ✅ Regularly backup your Neon database

---

Your APSF Culture app is now ready for production! 🚀
