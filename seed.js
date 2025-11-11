const mongoose = require('mongoose');
const Food = require('./models/Food');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/food-ordering';

const sampleFoods = [
  {
    name: 'Margherita Pizza',
    description: 'Classic pizza with fresh mozzarella, tomato sauce, and basil',
    price: 12.99,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
    available: true
  },
  {
    name: 'Caesar Salad',
    description: 'Fresh romaine lettuce with Caesar dressing, croutons, and parmesan',
    price: 8.99,
    category: 'Salad',
    image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400',
    available: true
  },
  {
    name: 'Chicken Wings',
    description: 'Crispy chicken wings with your choice of sauce',
    price: 10.99,
    category: 'Appetizer',
    image: 'https://images.unsplash.com/photo-1527477396000-e27137b2c28f?w=400',
    available: true
  },
  {
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with chocolate frosting',
    price: 6.99,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
    available: true
  },
  {
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice',
    price: 3.99,
    category: 'Beverage',
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400',
    available: true
  },
  {
    name: 'Grilled Salmon',
    description: 'Fresh salmon grilled to perfection with vegetables',
    price: 18.99,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400',
    available: true
  },
  {
    name: 'Mozzarella Sticks',
    description: 'Crispy mozzarella sticks served with marinara sauce',
    price: 7.99,
    category: 'Appetizer',
    image: 'https://images.unsplash.com/photo-1618164436269-1d3e6b4b4b4b?w=400',
    available: true
  },
  {
    name: 'Tiramisu',
    description: 'Classic Italian dessert with coffee and mascarpone',
    price: 7.99,
    category: 'Dessert',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400',
    available: true
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Clear existing foods
    await Food.deleteMany({});
    console.log('Cleared existing food items');

    // Insert sample foods
    await Food.insertMany(sampleFoods);
    console.log('Sample food items inserted successfully');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();

