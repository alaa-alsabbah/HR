# HR Management System

A modern, full-featured HR Management System built with React, TypeScript, and Node.js. This system provides comprehensive employee management, attendance tracking, and leave management capabilities.

## 🚀 Features

- **Employee Management**: Add, edit, and delete employees with detailed information
- **Check-in/Check-out**: Record employee attendance with timestamps
- **Leave Management**: Request and manage various types of leaves (vacation, sick, personal, etc.)
- **Dashboard**: Real-time statistics and overview of your HR data
- **Modern UI**: Beautiful, responsive design with Tailwind CSS
- **JSON Database**: Simple JSON file-based storage (easy to migrate to a real database later)

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: JSON file storage

## 📦 Installation

1. Install all dependencies:
```bash
npm run install:all
```

Or install manually:
```bash
# Root
npm install

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## 🏃 Running the Application

### Development Mode (Both Frontend & Backend)
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend development server on `http://localhost:3000`

### Run Separately

**Backend only:**
```bash
cd backend
npm run dev
```

**Frontend only:**
```bash
cd frontend
npm run dev
```

## 📁 Project Structure

```
HR/
├── backend/
│   ├── server.js          # Express API server
│   ├── database.json      # JSON database file
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   ├── index.html
│   └── package.json
└── package.json           # Root package.json
```

## 🎯 API Endpoints

### Employees
- `GET /api/employees` - Get all employees
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee

### Check-ins
- `GET /api/checkins` - Get all check-ins (optional: ?employeeId=xxx)
- `POST /api/checkins` - Create check-in/check-out record

### Leaves
- `GET /api/leaves` - Get all leaves (optional: ?employeeId=xxx)
- `POST /api/leaves` - Create leave request
- `PUT /api/leaves/:id` - Update leave request
- `DELETE /api/leaves/:id` - Delete leave request

## 📊 Database Schema

The `database.json` file contains three main collections:

```json
{
  "employees": [
    {
      "id": "string",
      "name": "string",
      "email": "string",
      "position": "string",
      "department": "string",
      "phone": "string",
      "hireDate": "YYYY-MM-DD",
      "createdAt": "ISO timestamp"
    }
  ],
  "checkIns": [
    {
      "id": "string",
      "employeeId": "string",
      "type": "checkin" | "checkout",
      "timestamp": "ISO timestamp"
    }
  ],
  "leaves": [
    {
      "id": "string",
      "employeeId": "string",
      "type": "vacation" | "sick" | "personal" | "other",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "reason": "string",
      "status": "pending" | "approved" | "rejected",
      "createdAt": "ISO timestamp"
    }
  ]
}
```

## 🎨 Features in Detail

### Dashboard
- Total employees count
- Today's check-ins
- Pending leave requests
- Employees on leave today
- Recent check-in activity

### Employee Management
- Add new employees with full details
- Edit existing employee information
- Delete employees
- View employee cards with key information

### Check-in/Check-out
- Select employee and record check-in
- Record check-out
- View today's attendance
- View recent activity history

### Leave Management
- Request leaves (vacation, sick, personal, other)
- Approve/reject leave requests
- View all leave requests with status
- Filter by status (pending, approved, rejected)
- Leave statistics dashboard

## 🔧 Configuration

The backend server runs on port `3001` by default. You can change this in `backend/server.js`.

The frontend runs on port `3000` by default. You can change this in `frontend/vite.config.ts`.

## 📝 Notes

- The database is stored in `backend/database.json`
- All timestamps are stored in ISO format
- The system uses a simple JSON file for storage - perfect for development and small teams
- Easy to migrate to MongoDB, PostgreSQL, or any other database later

## 🚀 Future Enhancements

- User authentication and authorization
- Role-based access control
- Email notifications
- Reports and analytics
- Export to PDF/Excel
- Calendar view for leaves
- Employee profiles with photos
- Integration with payroll systems

## 📄 License

MIT
