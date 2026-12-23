const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Profile = require('./models/Profile');
const Preference = require('./models/Preference');
const RoomListing = require('./models/RoomListing');

const SAMPLE_USERS = [
  {
    name: 'Aarav Kulkarni',
    email: 'aarav@roomiematch.demo',
    password: 'password123',
    role: 'student',
    profile: {
      age: 20,
      gender: 'Male',
      occupation: 'B.Tech CSE (KLE Tech)',
      location: 'Vidyanagar, Hubballi',
      stay_type: 'flat',
      bio: 'Quiet, clean, and looking for a 2BHK near KLE Tech campus. Love coding and filter coffee.',
    },
    preference: {
      budget_min: 5000,
      budget_max: 9000,
      food_habit: 'veg',
      smoking: 'no',
      drinking: 'no',
      sleep_schedule: 'early',
      cleanliness: 'high',
    },
  },
  {
    name: 'Sneha Patil',
    email: 'sneha@roomiematch.demo',
    password: 'password123',
    role: 'student',
    profile: {
      age: 21,
      gender: 'Female',
      occupation: 'B.Tech ECE (KLE Tech)',
      location: 'Shirur Park, Hubballi',
      stay_type: 'flat',
      bio: 'Final year student looking for an easygoing flatmate near Shirur Park or Vidyanagar.',
    },
    preference: {
      budget_min: 6000,
      budget_max: 10000,
      food_habit: 'both',
      smoking: 'no',
      drinking: 'prefer_not',
      sleep_schedule: 'flexible',
      cleanliness: 'high',
    },
  },
  {
    name: 'Rohan Deshmukh',
    email: 'rohan@roomiematch.demo',
    password: 'password123',
    role: 'professional',
    profile: {
      age: 25,
      gender: 'Male',
      occupation: 'Software Engineer',
      location: 'Koramangala, Bengaluru',
      stay_type: 'flat',
      bio: 'Working hybrid in Bengaluru. Respects privacy, keeps common areas tidy, enjoys weekend treks.',
    },
    preference: {
      budget_min: 12000,
      budget_max: 18000,
      food_habit: 'non-veg',
      smoking: 'no',
      drinking: 'yes',
      sleep_schedule: 'late',
      cleanliness: 'medium',
    },
  },
  {
    name: 'Ananya Rao',
    email: 'ananya@roomiematch.demo',
    password: 'password123',
    role: 'professional',
    profile: {
      age: 24,
      gender: 'Female',
      occupation: 'UI/UX Designer',
      location: 'Indiranagar, Bengaluru',
      stay_type: 'room',
      bio: 'Designer working in Indiranagar. Looking for a sunlit room in a shared flat with friendly flatmates.',
    },
    preference: {
      budget_min: 14000,
      budget_max: 22000,
      food_habit: 'veg',
      smoking: 'no',
      drinking: 'prefer_not',
      sleep_schedule: 'flexible',
      cleanliness: 'high',
    },
  },
  {
    name: 'Karthik Hegde',
    email: 'karthik@roomiematch.demo',
    password: 'password123',
    role: 'student',
    profile: {
      age: 22,
      gender: 'Male',
      occupation: 'MCA Student',
      location: 'Keshwapur, Hubballi',
      stay_type: 'pg',
      bio: 'Night owl during exams, otherwise chill. Looking for a budget-friendly shared room.',
    },
    preference: {
      budget_min: 4500,
      budget_max: 7500,
      food_habit: 'both',
      smoking: 'no',
      drinking: 'no',
      sleep_schedule: 'late',
      cleanliness: 'medium',
    },
  },
  {
    name: 'Meera Joshi',
    email: 'meera@roomiematch.demo',
    password: 'password123',
    role: 'professional',
    profile: {
      age: 26,
      gender: 'Female',
      occupation: 'Data Analyst',
      location: 'Kothrud, Pune',
      stay_type: 'flat',
      bio: 'Moved to Pune recently. Looking for a vegetarian, non-smoking flatmate near Kothrud.',
    },
    preference: {
      budget_min: 9000,
      budget_max: 14000,
      food_habit: 'veg',
      smoking: 'no',
      drinking: 'no',
      sleep_schedule: 'early',
      cleanliness: 'high',
    },
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding...');

  let firstUser = null;

  for (const item of SAMPLE_USERS) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = await User.create({
        name: item.name,
        email: item.email,
        password: item.password,
        role: item.role,
      });
    }
    if (!firstUser) firstUser = user;

    await Profile.findOneAndUpdate(
      { user: user._id },
      { user: user._id, ...item.profile },
      { returnDocument: 'after', upsert: true }
    );

    await Preference.findOneAndUpdate(
      { user: user._id },
      { user: user._id, ...item.preference },
      { returnDocument: 'after', upsert: true }
    );
  }

  const existingRooms = await RoomListing.countDocuments();
  if (existingRooms === 0 && firstUser) {
    await RoomListing.insertMany([
      {
        owner: firstUser._id,
        title: 'Spacious Room in 2BHK near KLE Tech',
        location: 'Vidyanagar, Hubballi',
        rent: 7000,
        stay_type: 'flat',
        description: 'Walking distance to KLE Technological University. Semi-furnished with balcony.',
        amenities: ['WiFi', 'Geyser', 'Bike Parking', 'Kitchen'],
      },
      {
        owner: firstUser._id,
        title: 'Single Room in 3BHK Apartment',
        location: 'Koramangala, Bengaluru',
        rent: 15500,
        stay_type: 'flat',
        description: 'Attached washroom, close to bus stop and cafes. Looking for a working professional.',
        amenities: ['WiFi', 'Washing Machine', 'Fridge', 'Power Backup'],
      },
      {
        owner: firstUser._id,
        title: 'Twin-Sharing PG with Meals',
        location: 'Shirur Park, Hubballi',
        rent: 6000,
        stay_type: 'pg',
        description: 'Homely veg meals included, quiet study-friendly environment.',
        amenities: ['WiFi', 'Meals Included', 'CCTV', 'Laundry'],
      },
    ]);
  }

  console.log('✅ Seeded sample flatmates and room listings!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
