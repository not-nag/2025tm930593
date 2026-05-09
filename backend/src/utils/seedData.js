/**
 * Seed script to populate the database with sample data.
 * Run: node src/utils/seedData.js
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Complaint = require('../models/Complaint');

dotenv.config();

const users = [
  {
    name: 'Admin Warden',
    email: 'admin@hostel.edu',
    password: 'admin123',
    role: 'admin',
    phone: '9876543210',
  },
  {
    name: 'Ramesh Kumar',
    email: 'ramesh@hostel.edu',
    password: 'staff123',
    role: 'staff',
    phone: '9876543211',
    specialization: 'plumbing',
  },
  {
    name: 'Suresh Singh',
    email: 'suresh@hostel.edu',
    password: 'staff123',
    role: 'staff',
    phone: '9876543212',
    specialization: 'electrical',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@hostel.edu',
    password: 'student123',
    role: 'resident',
    phone: '9876543213',
    roomNumber: 'A-201',
    hostelBlock: 'Block A',
  },
  {
    name: 'Rahul Verma',
    email: 'rahul@hostel.edu',
    password: 'student123',
    role: 'resident',
    phone: '9876543214',
    roomNumber: 'B-105',
    hostelBlock: 'Block B',
  },
  {
    name: 'Anita Patel',
    email: 'anita@hostel.edu',
    password: 'student123',
    role: 'resident',
    phone: '9876543215',
    roomNumber: 'A-310',
    hostelBlock: 'Block A',
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Complaint.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`Created ${createdUsers.length} users`);

    const [admin, plumber, electrician, priya, rahul, anita] = createdUsers;

    // Create sample complaints
    const complaints = [
      {
        title: 'Water leaking from bathroom tap',
        description:
          'The bathroom tap has been leaking continuously for 2 days. Water is wasting and the floor stays wet.',
        category: 'plumbing',
        priority: 'high',
        status: 'assigned',
        createdBy: priya._id,
        assignedTo: plumber._id,
        roomNumber: 'A-201',
        hostelBlock: 'Block A',
      },
      {
        title: 'Ceiling fan not working',
        description:
          'The ceiling fan in my room has stopped working since yesterday. It makes a buzzing sound but the blades do not rotate.',
        category: 'electrical',
        priority: 'medium',
        status: 'pending',
        createdBy: rahul._id,
        roomNumber: 'B-105',
        hostelBlock: 'Block B',
      },
      {
        title: 'Broken study table leg',
        description:
          'One leg of the study table is broken. The table is unstable and cannot be used for studying.',
        category: 'furniture',
        priority: 'medium',
        status: 'resolved',
        createdBy: anita._id,
        assignedTo: plumber._id,
        roomNumber: 'A-310',
        hostelBlock: 'Block A',
        resolvedAt: new Date(),
      },
      {
        title: 'WiFi not connecting in Block B',
        description:
          'Internet connectivity has been very poor in Block B since last week. WiFi keeps disconnecting every few minutes.',
        category: 'internet',
        priority: 'high',
        status: 'in_progress',
        createdBy: rahul._id,
        assignedTo: electrician._id,
        roomNumber: 'B-105',
        hostelBlock: 'Block B',
      },
      {
        title: 'Cockroach infestation in kitchen',
        description:
          'There are too many cockroaches in the common kitchen area. Need pest control urgently.',
        category: 'pest_control',
        priority: 'urgent',
        status: 'pending',
        createdBy: priya._id,
        roomNumber: 'A-201',
        hostelBlock: 'Block A',
      },
    ];

    const createdComplaints = await Complaint.create(complaints);
    console.log(`Created ${createdComplaints.length} sample complaints`);

    console.log('\n--- Seed Data Summary ---');
    console.log('Login Credentials:');
    console.log('  Admin:    admin@hostel.edu / admin123');
    console.log('  Staff:    ramesh@hostel.edu / staff123');
    console.log('  Staff:    suresh@hostel.edu / staff123');
    console.log('  Resident: priya@hostel.edu / student123');
    console.log('  Resident: rahul@hostel.edu / student123');
    console.log('  Resident: anita@hostel.edu / student123');
    console.log('-------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
