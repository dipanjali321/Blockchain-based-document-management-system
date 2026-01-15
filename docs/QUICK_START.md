# Quick Start Guide

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v16 or higher)
- MongoDB running locally
- IPFS node (local or remote)
- MetaMask browser extension
- Ethereum node (for blockchain)

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Start the frontend:
```bash
npm start
```

### 4. MetaMask Setup

1. Install MetaMask browser extension
2. Create/import wallet
3. Switch to the correct network (as configured in .env)
4. Ensure you have test ETH for transactions

## 🔄 Complete User Flow

### Step 1: Landing Page
- Visit `http://localhost:3000`
- Click "Connect Wallet"
- Approve MetaMask connection
- Wallet address appears in navbar

### Step 2: Role Selection (First Time Only)
- If new user, redirected to `/select-role`
- Choose "Student" or "Verifier"
- Admin role requires manual approval
- Role is saved to database

### Step 3: Dashboard Navigation
Based on selected role, user is redirected to:
- `/student/dashboard` - For students
- `/verifier/dashboard` - For verifiers  
- `/admin/dashboard` - For admins

## 📱 Student Workflow

1. **Upload Document**
   - Navigate to `/student/upload`
   - Select file (PDF, DOC, TXT, JPG, PNG)
   - Add title and description
   - Click "Upload Document"
   - File is uploaded to IPFS
   - Hash is stored on blockchain

2. **Manage Documents**
   - Navigate to `/student/documents`
   - View all uploaded documents
   - See verification status
   - Share with verifiers

3. **Share Documents**
   - Click "Share" on any document
   - Enter verifier's wallet address
   - Document becomes accessible to verifier

## 🔍 Verifier Workflow

1. **Verify Documents**
   - Navigate to `/verifier/verify`
   - Upload document to verify
   - System compares with blockchain hash
   - Result: "Authentic" or "Invalid"

2. **View History**
   - Navigate to `/verifier/history`
   - See all verification attempts
   - Filter by result type

3. **Verified Documents**
   - Navigate to `/verifier/verified`
   - View all documents you've verified
   - See verification details

## 👑 Admin Workflow

1. **User Management**
   - Navigate to `/admin/users`
   - View all registered users
   - Change user roles
   - Enable/disable accounts

2. **Verifier Requests**
   - Navigate to `/admin/verifiers`
   - Approve verifier applications
   - Manage verifier permissions

3. **System Oversight**
   - Navigate to `/admin/documents` - View all documents
   - Navigate to `/admin/audit` - View system logs
   - Navigate to `/admin/settings` - System configuration

## 🔧 Troubleshooting

### MetaMask Issues
- Ensure MetaMask is unlocked
- Check if you're on the correct network
- Clear browser cache if needed

### Backend Issues
- Check if MongoDB is running
- Verify environment variables
- Check backend console logs

### IPFS Issues
- Ensure IPFS node is running
- Check IPFS API URL in .env
- Verify IPFS connectivity

### Blockchain Issues
- Check Ethereum node connection
- Verify contract address
- Ensure sufficient ETH balance

## 📊 API Endpoints

### Authentication
- `POST /api/auth/wallet-login` - Wallet authentication
- `POST /api/auth/select-role` - Role selection

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/my` - Get user documents
- `POST /api/documents/share` - Share document

### Verification
- `POST /api/verify/verify` - Verify document
- `GET /api/verify/history` - Verification history

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/user-role` - Update user role
- `GET /api/admin/audit-logs` - Get audit logs

## 🔒 Security Notes

- All documents are secured with blockchain technology
- IPFS provides decentralized storage
- MetaMask ensures wallet security
- All actions are logged for audit
- Role-based access control

## 📞 Support

For issues:
1. Check console logs
2. Verify all services are running
3. Check network connectivity
4. Review this guide

The system is now ready for testing! 🎉
