# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm run install:all
```

### Step 2: Start the Application
```bash
npm run dev
```

This will start both the backend (port 3001) and frontend (port 3000) servers.

### Step 3: Open Your Browser
Navigate to: **http://localhost:3000**

## 🎯 First Steps

1. **Add Employees**: Go to the "Employees" page and click "Add Employee"
2. **Record Check-ins**: Go to "Check In/Out" and record attendance
3. **Manage Leaves**: Go to "Leaves" to request and approve leaves

## 📋 Sample Data

The system comes with 2 sample employees pre-loaded:
- John Doe (Software Engineer)
- Jane Smith (HR Manager)

You can start using these for testing or add your own employees.

## 🔧 Troubleshooting

**Port already in use?**
- Backend: Change port in `backend/server.js` (line 11)
- Frontend: Change port in `frontend/vite.config.ts` (line 6)

**Dependencies not installing?**
- Make sure you have Node.js 18+ installed
- Try deleting `node_modules` and running `npm install` again

**Database not found?**
- The database file will be created automatically on first run
- It's located at `backend/database.json`

## 💡 Tips

- The sidebar is responsive - use the menu button on mobile
- All data is stored in `backend/database.json`
- You can edit the JSON file directly if needed
- The system uses modern React patterns with TypeScript for type safety

Enjoy your new HR Management System! 🎉
