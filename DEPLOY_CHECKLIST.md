# 🚀 Quick Deployment Checklist

## Before Deploying

- [ ] Run the SQL schema in Neon Console (from `schema.sql`)
- [ ] Test locally with `npm start` (should see PostgreSQL connection)
- [ ] Verify `.env` has correct Neon connection string
- [ ] Create `.gitignore` file ✅
- [ ] Remove any sensitive data from code

## Git Setup

```bash
git init
git add .
git commit -m "Initial commit - APSF Culture"
```

Create repository on GitHub, then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/apsf-culture.git
git push -u origin main
```

## Vercel Deployment

### Quick Deploy (5 minutes):

1. **Go to**: https://vercel.com/new
2. **Import** your GitHub repository
3. **Add Environment Variables**:
   - `DATABASE_URL` = Your Neon connection string
   - `JWT_SECRET` = Your secret key
   - `NODE_ENV` = production
4. **Click Deploy**

### After First Deploy:

1. Get your Vercel URL (e.g., `https://apsf-culture.vercel.app`)
2. Update `config.js`:
   ```javascript
   production: 'https://YOUR-PROJECT.vercel.app/api'
   ```
3. Add `<script src="config.js"></script>` to all HTML files BEFORE other scripts
4. Commit and push - Vercel auto-deploys

## Test Deployment

Visit these URLs (replace with your domain):

- [ ] https://your-project.vercel.app/api/health
- [ ] https://your-project.vercel.app/apsf.html
- [ ] https://your-project.vercel.app/signup.html

## Create Admin

In Neon SQL Editor:
```sql
-- Register account first on website, then:
UPDATE parents SET role = 'admin' WHERE email = 'your-email@example.com';
```

## Done! 🎉

Your app is live at: `https://your-project.vercel.app`

---

## Quick Commands

**Local development:**
```bash
npm start
```

**Deploy updates:**
```bash
git add .
git commit -m "Update message"
git push
```
(Vercel auto-deploys from main branch)

**View logs:**
https://vercel.com/dashboard → Your Project → Deployments

---

## Troubleshooting

**Problem**: API not working
- **Solution**: Check environment variables in Vercel dashboard

**Problem**: Database connection error
- **Solution**: Verify DATABASE_URL includes `?sslmode=require`

**Problem**: Photos not uploading
- **Solution**: Check 50MB limit in server.js

---

## Support

- Vercel Docs: https://vercel.com/docs
- Neon Docs: https://neon.tech/docs
- Project Dashboard: https://vercel.com/dashboard
