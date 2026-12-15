# CabGo - Online Cab Booking System

A complete frontend application for an online cab booking system built with React.js, featuring customer, driver, and admin portals.

## 🚀 Features

### Customer Features
- User registration and authentication
- Book rides with fare estimation
- Real-time ride tracking (UI)
- Ride history with filters
- Multiple payment methods
- Profile management
- Responsive design

### Driver Features
- Driver registration with vehicle details
- Accept/Reject ride requests
- Toggle online/offline status
- Trip history and earnings
- Profile and vehicle management
- Performance statistics

### Admin Features
- System dashboard with analytics
- User management (block/unblock)
- Driver management
- Dynamic pricing configuration
- Reports and analytics
- System monitoring

## 🛠️ Tech Stack

- **React.js** - Frontend framework
- **React Router DOM** - Navigation and routing
- **Context API** - State management
- **Axios** - HTTP client (configured for backend)
- **React Toastify** - Toast notifications
- **CSS3** - Styling with custom properties
- **Framer Motion** - Animations (optional)

## 📁 Project Structure

```
src/
├── components/          # Reusable components
│   ├── Button.js
│   ├── Card.js
│   ├── Input.js
│   ├── Loader.js
│   ├── Navbar.js
│   └── Sidebar.js
├── context/            # Context providers
│   ├── AuthContext.js
│   └── ThemeContext.js
├── pages/              # Page components
│   ├── Home.js
│   ├── Login.js
│   ├── Register.js
│   ├── customer/       # Customer pages
│   ├── driver/         # Driver pages
│   └── admin/          # Admin pages
├── routes/             # Routing configuration
│   ├── AppRoutes.js
│   └── ProtectedRoute.js
├── services/           # API services
│   ├── api.js
│   └── mockData.js
├── App.js
└── index.js
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd cab-booking-system
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

## 🔐 Demo Credentials

### Customer Account
- Email: `customer@test.com`
- Password: `password`

### Driver Account
- Email: `driver@test.com`
- Password: `password`

### Admin Account
- Email: `admin@test.com`
- Password: `password`

## 🎨 Features Breakdown

### Authentication
- Role-based login (Customer/Driver/Admin)
- JWT token storage
- Protected routes
- Persistent sessions

### Ride Booking
- Pickup and drop-off location input
- Distance-based fare calculation
- Real-time fare estimation
- Ride status tracking

### Payment System
- Multiple payment methods (Card/Wallet/Cash)
- Save payment cards
- Transaction history
- Secure payment processing (UI ready)

### Admin Dashboard
- User and driver management
- Dynamic pricing configuration
- Revenue analytics
- System reports

## 🌐 API Integration

The app is configured to work with a backend API at `http://localhost:8080/api`

### API Endpoints (Ready to integrate)

```javascript
// Authentication
POST /auth/login
POST /auth/register

// Rides
GET /rides
POST /rides/book
GET /rides/history

// Driver
PUT /driver/status
GET /driver/requests
PUT /driver/rides/:id/accept

// Admin
GET /admin/users
GET /admin/drivers
PUT /admin/pricing
GET /admin/stats
```

## 🎨 Theming

The app supports dark mode with a theme toggle in the navbar. Theme preference is saved in localStorage.

### Color Scheme
- Primary: Yellow (#FFC107)
- Secondary: Dark Gray (#212121)
- Accent: Blue (#2196F3)
- Success: Green (#4CAF50)
- Danger: Red (#F44336)

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🔧 Configuration

### Backend URL
Update the API base URL in `src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### Mock Data
Mock data is available in `src/services/mockData.js` for testing without a backend.

## 📦 Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## 🚀 Deployment

The app can be deployed to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Developer Notes

### Adding New Features
1. Create components in `src/components/`
2. Add pages in appropriate role folder
3. Update routes in `src/routes/AppRoutes.js`
4. Add API calls in `src/services/api.js`

### State Management
- Authentication state: `AuthContext`
- Theme state: `ThemeContext`
- Add new contexts in `src/context/`

### Styling Guidelines
- Use CSS custom properties for colors
- Follow BEM naming convention
- Keep styles modular and component-specific
- Support dark mode in all new components

## 🐛 Known Issues

- Google Maps integration is placeholder (needs API key)
- Real-time tracking requires WebSocket implementation
- Payment processing needs backend integration

## 📞 Support

For issues and questions, please open an issue in the repository.

---

Built with ❤️ using React.js
