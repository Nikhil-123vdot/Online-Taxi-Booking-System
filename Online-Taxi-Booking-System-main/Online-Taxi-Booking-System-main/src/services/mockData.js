// Mock data for demonstration when backend is not available

export const mockUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'customer', phone: '1234567890', status: 'active' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'customer', phone: '0987654321', status: 'active' },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'customer', phone: '5551234567', status: 'blocked' },
];

export const mockDrivers = [
  { id: 1, name: 'Robert Brown', email: 'robert@example.com', phone: '1112223333', vehicle: 'Toyota Camry', license: 'ABC123', rating: 4.8, status: 'online', trips: 245 },
  { id: 2, name: 'Sarah Wilson', email: 'sarah@example.com', phone: '4445556666', vehicle: 'Honda Accord', license: 'XYZ789', rating: 4.9, status: 'offline', trips: 312 },
  { id: 3, name: 'David Lee', email: 'david@example.com', phone: '7778889999', vehicle: 'Hyundai Elantra', license: 'DEF456', rating: 4.7, status: 'online', trips: 189 },
];

export const mockRides = [
  { id: 1, pickup: '123 Main St', dropoff: '456 Oak Ave', fare: 25.50, status: 'completed', date: '2024-01-15', driver: 'Robert Brown', rating: 5 },
  { id: 2, pickup: '789 Pine Rd', dropoff: '321 Elm St', fare: 18.75, status: 'completed', date: '2024-01-14', driver: 'Sarah Wilson', rating: 4 },
  { id: 3, pickup: '555 Maple Dr', dropoff: '888 Cedar Ln', fare: 32.00, status: 'ongoing', date: '2024-01-16', driver: 'David Lee', rating: null },
  { id: 4, pickup: '999 Birch Ct', dropoff: '111 Spruce Way', fare: 15.25, status: 'cancelled', date: '2024-01-13', driver: null, rating: null },
];

export const mockIncomingRequests = [
  { id: 101, customer: 'John Doe', pickup: '123 Main St', dropoff: '456 Oak Ave', fare: 25.50, distance: '8.5 km', time: '2 mins ago' },
  { id: 102, customer: 'Jane Smith', pickup: '789 Pine Rd', dropoff: '321 Elm St', fare: 18.75, distance: '5.2 km', time: '5 mins ago' },
];

export const mockDashboardStats = {
  totalUsers: 1245,
  totalDrivers: 89,
  activeRides: 23,
  totalRevenue: 45678.90,
  todayRides: 156,
  completedRides: 8934,
};

export const mockPricing = {
  baseFare: 5.00,
  perKm: 2.50,
  perMinute: 0.50,
  minimumFare: 10.00,
  cancellationFee: 3.00,
};

// Mock API responses
export const mockLogin = (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'customer@test.com' && password === 'password') {
        resolve({
          data: {
            user: { id: 1, name: 'John Doe', email: 'customer@test.com', role: 'customer', phone: '1234567890' },
            token: 'mock-customer-token-12345'
          }
        });
      } else if (email === 'driver@test.com' && password === 'password') {
        resolve({
          data: {
            user: { id: 2, name: 'Robert Brown', email: 'driver@test.com', role: 'driver', phone: '1112223333', vehicle: 'Toyota Camry' },
            token: 'mock-driver-token-67890'
          }
        });
      } else if (email === 'admin@test.com' && password === 'password') {
        resolve({
          data: {
            user: { id: 3, name: 'Admin User', email: 'admin@test.com', role: 'admin' },
            token: 'mock-admin-token-11111'
          }
        });
      } else {
        reject({ response: { data: { message: 'Invalid credentials' } } });
      }
    }, 1000);
  });
};

export const mockRegister = (userData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: {
          user: { ...userData, id: Date.now() },
          token: 'mock-token-' + Date.now()
        }
      });
    }, 1000);
  });
};

export const calculateFare = (distance) => {
  const baseFare = mockPricing.baseFare;
  const perKm = mockPricing.perKm;
  const fare = baseFare + (distance * perKm);
  return Math.max(fare, mockPricing.minimumFare);
};
