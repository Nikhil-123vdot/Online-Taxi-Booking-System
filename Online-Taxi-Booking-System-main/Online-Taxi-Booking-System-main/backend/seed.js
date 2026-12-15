const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User    = require('./models/User');
const Driver  = require('./models/Driver');
const Ride    = require('./models/Ride');
const Pricing = require('./models/Pricing');

const seed = async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('<username>')) {
    console.error('\n❌ Please set your MongoDB Atlas MONGO_URI in backend/.env first!');
    console.error('   Steps:');
    console.error('   1. Go to https://cloud.mongodb.com');
    console.error('   2. Create a free cluster (M0)');
    console.error('   3. Click Connect → Drivers → copy the connection string');
    console.error('   4. Replace <username> and <password> in backend/.env\n');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000
  });
  console.log('✅ Connected to MongoDB Atlas');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Driver.deleteMany({}),
    Ride.deleteMany({}),
    Pricing.deleteMany({})
  ]);
  console.log('Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@test.com',
    password: 'password',
    phone: '0000000000',
    role: 'admin'
  });

  // Create customers
  const customer1 = await User.create({
    name: 'John Doe',
    email: 'customer@test.com',
    password: 'password',
    phone: '1234567890',
    role: 'customer'
  });

  const customer2 = await User.create({
    name: 'Jane Smith',
    email: 'jane@test.com',
    password: 'password',
    phone: '0987654321',
    role: 'customer'
  });

  // Create drivers
  const driverUser1 = await User.create({
    name: 'Robert Brown',
    email: 'driver@test.com',
    password: 'password',
    phone: '1112223333',
    role: 'driver'
  });

  const driverUser2 = await User.create({
    name: 'Sarah Wilson',
    email: 'sarah@test.com',
    password: 'password',
    phone: '4445556666',
    role: 'driver'
  });

  const driver1 = await Driver.create({
    user: driverUser1._id,
    vehicle: 'Toyota Camry',
    license: 'ABC123',
    isOnline: true,
    rating: 4.8,
    totalTrips: 245,
    totalEarnings: 8234.50
  });

  const driver2 = await Driver.create({
    user: driverUser2._id,
    vehicle: 'Honda Accord',
    license: 'XYZ789',
    isOnline: false,
    rating: 4.9,
    totalTrips: 312,
    totalEarnings: 10456.75
  });

  // Create pricing
  await Pricing.create({
    baseFare: 5.00,
    perKm: 2.50,
    perMinute: 0.50,
    minimumFare: 10.00,
    cancellationFee: 3.00,
    surgeMultiplier: 1.0,
    updatedBy: admin._id
  });

  // Create sample rides
  await Ride.create([
    {
      customer: customer1._id,
      driver: driverUser1._id,
      pickup: '123 Main St',
      dropoff: '456 Oak Ave',
      distance: 8.5,
      fare: 26.25,
      status: 'completed',
      paymentStatus: 'paid',
      rating: 5,
      rideType: 'standard'
    },
    {
      customer: customer1._id,
      driver: driverUser2._id,
      pickup: '789 Pine Rd',
      dropoff: '321 Elm St',
      distance: 5.2,
      fare: 18.00,
      status: 'completed',
      paymentStatus: 'paid',
      rating: 4,
      rideType: 'standard'
    },
    {
      customer: customer2._id,
      driver: driverUser1._id,
      pickup: '555 Maple Dr',
      dropoff: '888 Cedar Ln',
      distance: 12.0,
      fare: 35.00,
      status: 'completed',
      paymentStatus: 'paid',
      rating: 5,
      rideType: 'premium'
    },
    {
      customer: customer1._id,
      pickup: '999 Birch Ct',
      dropoff: '111 Spruce Way',
      distance: 3.5,
      fare: 13.75,
      status: 'pending',
      rideType: 'standard'
    }
  ]);

  console.log('\n✅ Database seeded successfully!\n');
  console.log('Demo Credentials:');
  console.log('  Admin    → admin@test.com    / password');
  console.log('  Customer → customer@test.com / password');
  console.log('  Driver   → driver@test.com   / password\n');

  mongoose.disconnect();
};

seed().catch(err => {
  console.error('Seed error:', err);
  mongoose.disconnect();
});
