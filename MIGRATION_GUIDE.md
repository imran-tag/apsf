# Migration Guide: MongoDB → PostgreSQL (Neon)

## ✅ What's Been Done

1. ✅ Installed PostgreSQL client library (`pg`)
2. ✅ Created SQL schema file (`schema.sql`)
3. ✅ Converted all database operations from Mongoose to PostgreSQL
4. ✅ Backed up MongoDB version (`server-mongodb.js`)

## 📋 Steps to Complete Migration

### Step 1: Update .env file

Replace the placeholder in `.env` with your actual Neon connection string:

```env
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/YOUR_DATABASE?sslmode=require
```

Your connection string should look something like:
```
postgresql://neondb_owner:abcd1234@ep-something-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
```

### Step 2: Run the SQL Schema

You need to create the tables in your Neon database. You have two options:

#### Option A: Using Neon Console (Recommended)

1. Go to https://console.neon.tech
2. Select your project
3. Click on "SQL Editor"
4. Copy the entire contents of `schema.sql`
5. Paste and execute it

#### Option B: Using psql Command Line

```bash
psql "postgresql://neondb_owner:YOUR_PASSWORD@YOUR_HOST/YOUR_DATABASE?sslmode=require" -f schema.sql
```

### Step 3: Create an Admin User (Optional)

After running the schema, you can create an admin user manually:

```sql
-- In Neon SQL Editor, run this:
INSERT INTO parents (email, password, first_name, last_name, phone, role)
VALUES (
    'admin@apsf.com',
    '$2a$10$YourHashedPasswordHere',  -- You'll need to hash a password
    'Admin',
    'APSF',
    '+33612345678',
    'admin'
);
```

Or simply register a parent account and manually update their role:

```sql
UPDATE parents SET role = 'admin' WHERE email = 'your-email@example.com';
```

### Step 4: Start the Server

```bash
npm start
```

You should see:
```
🚀 Serveur démarré sur le port 5000
✅ Connected to PostgreSQL (Neon)
📊 Base de données: PostgreSQL (Neon)
```

## 🔄 What Changed

### Database Structure

- **MongoDB Collections** → **PostgreSQL Tables**
  - `parents` collection → `parents` table
  - `students` collection → `students` table

### Key Differences

1. **IDs**: MongoDB's `_id` ObjectId → PostgreSQL's `id` SERIAL
2. **Nested Objects**: Flattened into columns with prefixes:
   - `child.firstName` → `child_first_name`
   - `parent1.mobile` → `parent1_mobile`
3. **Arrays**: `emergencyContacts` array → JSONB column
4. **Indexes**: Automatically created for better performance

### API Compatibility

✅ All API endpoints remain exactly the same!
- No changes needed to frontend code
- Same request/response formats
- Same authentication flow

## 🧪 Testing

1. **Health Check**: Visit http://localhost:5000/api/health
2. **Register a Parent**: Use the signup form
3. **Register a Child**: Fill out the registration form
4. **Admin Login**: Use your admin credentials
5. **View Dashboard**: Check if students appear correctly

## 🔧 Troubleshooting

### Connection Error

If you see "❌ Error connecting to PostgreSQL":
- Verify your DATABASE_URL in `.env`
- Ensure your Neon database is running
- Check if IP is whitelisted in Neon (Neon allows all IPs by default)

### Schema Errors

If you get "relation does not exist":
- Make sure you ran the `schema.sql` file
- Verify tables were created: `SELECT * FROM parents;`

### Missing Data

- The migration doesn't automatically transfer data from MongoDB
- You'll start with an empty database
- All new registrations will go to PostgreSQL

## 📦 Rollback to MongoDB

If you need to go back to MongoDB:

```bash
# Stop the server
# Restore the old server file
mv server.js server-postgres-backup.js
mv server-mongodb.js server.js

# Update .env
MONGODB_URI=mongodb://localhost:27017/apsf_culture

# Start server
npm start
```

## 🆘 Need Help?

Check these resources:
- Neon Documentation: https://neon.tech/docs
- PostgreSQL Tutorial: https://www.postgresql.org/docs/
- node-postgres: https://node-postgres.com/

## ✨ Benefits of PostgreSQL

- ✅ Better data integrity with strong typing
- ✅ ACID compliance
- ✅ Advanced querying capabilities
- ✅ Better performance for complex queries
- ✅ Managed by Neon (automatic backups, scaling)
- ✅ SQL is industry standard
