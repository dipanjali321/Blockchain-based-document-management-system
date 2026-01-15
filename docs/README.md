# Blockchain Document Verification System

A secure document verification platform using blockchain technology, IPFS storage, and role-based access control.

## 🏗️ System Architecture

```
User (Browser)
   ↓
React Frontend (Role-based UI)
   ↓
MetaMask Wallet (Authentication)
   ↓
Backend API (Node + Express)
   ↓
MongoDB (Metadata, roles, logs)
   ↓
Blockchain (Smart Contract – hashes & roles)
   ↓
IPFS (Actual document storage)
```

## 🚀 Features

### 🔐 MetaMask Integration
- Wallet-based authentication
- Role selection (Student, Verifier, Admin)
- Secure session management

### 📄 Document Management
- Upload documents to IPFS
- Blockchain hash verification
- Share documents with verifiers
- Track verification status

### 🛡️ Role-Based Access Control
- **Students**: Upload, manage, and share documents
- **Verifiers**: Verify document authenticity
- **Admins**: User management and system oversight

### ⛓️ Blockchain Integration
- Immutable document hashes
- Transparent verification history
- Smart contract integration

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB
- IPFS node (local or remote)
- MetaMask browser extension
- Ethereum node (for blockchain)

## 🛠️ Installation

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the frontend development server:
```bash
npm start
```

## ⚙️ Configuration

### Backend Environment Variables (.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blockchain-docs
JWT_SECRET=your-super-secret-jwt-key
ETHEREUM_RPC_URL=http://localhost:8545
PRIVATE_KEY=your-private-key-here
CONTRACT_ADDRESS=your-contract-address-here
IPFS_API_URL=http://localhost:5001
```

### Frontend Environment Variables

Create `.env` in frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📁 Project Structure

### Backend
```
backend/
├── controllers/
│   ├── authController.js
│   ├── documentController.js
│   ├── verifierController.js
│   └── adminController.js
├── routes/
│   ├── authRoutes.js
│   ├── documentRoutes.js
│   ├── verifierRoutes.js
│   └── adminRoutes.js
├── models/
│   ├── User.js
│   ├── Document.js
│   └── AuditLog.js
├── middleware/
│   ├── authMiddleware.js
│   └── roleMiddleware.js
├── blockchain/
│   └── contract.js
├── utils/
│   ├── ipfs.js
│   └── hash.js
└── server.js
```

### Frontend
```
frontend/
├── src/
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── SelectRole.jsx
│   │   ├── student/
│   │   ├── verifier/
│   │   └── admin/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   └── ProtectedRoute.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── services/
│   │   ├── api.js
│   │   └── wallet.js
│   ├── App.jsx
│   └── main.jsx
```

## 🔑 User Flow

### 1. Landing Page
- Connect MetaMask wallet
- Authenticate with backend

### 2. Role Selection (First Time Only)
- Choose role: Student or Verifier
- Admin role requires approval

### 3. Dashboard Navigation
- **Student**: Upload documents, share with verifiers
- **Verifier**: Verify documents, view history
- **Admin**: Manage users, oversee system

## 📊 API Endpoints

### Authentication
- `POST /api/auth/wallet-login` - Wallet authentication
- `POST /api/auth/select-role` - Role selection
- `GET /api/auth/profile` - Get user profile

### Documents
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/my` - Get user documents
- `POST /api/documents/share` - Share document
- `GET /api/documents/stats` - Get student stats

### Verification
- `POST /api/verify/verify` - Verify document
- `GET /api/verify/history` - Verification history

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/user-role` - Update user role
- `GET /api/admin/audit-logs` - Get audit logs

## 🔒 Security Features

- Blockchain-based document verification
- IPFS for decentralized storage
- Role-based access control
- Audit logging for all actions
- MetaMask wallet authentication

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

Run frontend tests:
```bash
cd frontend
npm test
```

## 📝 Smart Contract

The system uses an Ethereum smart contract for storing document hashes. The contract includes:

- `storeDocumentHash(string hash, address owner)` - Store document hash
- `verifyDocument(string hash)` - Verify document existence
- `getDocumentOwner(string hash)` - Get document owner

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB database
2. Configure environment variables
3. Deploy to your preferred platform (AWS, Heroku, etc.)

### Frontend Deployment
1. Build the application:
```bash
npm run build
```
2. Deploy to static hosting (Vercel, Netlify, etc.)

### Blockchain Deployment
1. Deploy smart contract to Ethereum network
2. Update contract address in environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Future Enhancements

- Mobile application
- Multi-chain support
- Advanced document analytics
- Integration with educational institutions
- Document templates and workflows
