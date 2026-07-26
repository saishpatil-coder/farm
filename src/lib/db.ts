import crypto from 'crypto';
import dbConnect from './mongodb';
import { 
  User as UserModel, 
  ProducerProfile as ProducerProfileModel, 
  BuyerProfile as BuyerProfileModel, 
  Product as ProductModel, 
  Order as OrderModel, 
  Review as ReviewModel, 
  Notification as NotificationModel 
} from './models';
import { getSeedData } from './seedData';

// Types and Interfaces
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'producer' | 'consumer' | 'admin';
}

export interface Address {
  fullName: string;
  mobileNumber: string;
  state: string;
  district: string;
  village: string;
  pinCode: string;
  streetAddress?: string;
}

export interface ProducerProfile {
  userId: string;
  fullName: string;
  profilePicture: string;
  farmerId: string;
  aadhaarNumber: string;
  mobileNumber: string;
  email: string;
  state: string;
  district: string;
  village: string;
  pinCode: string;
  gpsLocation?: string;
  farmingExperience: number;
  farmDescription: string;
  verificationStatus: 'Verified' | 'Pending' | 'Rejected';
  ratings: number;
  reviewsCount: number;
}

export interface BuyerProfile {
  userId: string;
  savedAddresses: Address[];
  wishlist: string[]; // product IDs
}

export interface Product {
  id: string;
  name: string;
  images: string[];
  category: string;
  subcategory: string;
  description: string;
  quantityAvailable: number;
  price: number;
  unit: string;
  harvestDate: string;
  isOrganic: boolean;
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  deliveryAvailable: boolean;
  producerId: string;
  producerName: string;
  producerLocation: string; // Village, District, State
  freshness: string;
  rating: number;
  reviewsCount: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  price: number;
  unit: string;
  producerId: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerMobile: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  total: number;
  shippingAddress: Address;
  paymentMethod: 'COD' | 'UPI' | 'Card' | 'Net Banking';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  orderStatus: 'Pending' | 'Accepted' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  buyerId: string;
  buyerName: string;
  rating: number; // 1 to 5
  comment: string;
  images?: string[];
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  users: User[];
  producers: ProducerProfile[];
  buyers: BuyerProfile[];
  products: Product[];
  orders: Order[];
  reviews: Review[];
  notifications: Notification[];
}

// Seeding function
export const ensureDbConnectedAndSeeded = async () => {
  await dbConnect();
  
  // Check if seeding is needed
  const userCount = await UserModel.countDocuments();
  if (userCount === 0) {
    console.log('Database is empty. Seeding data...');
    const seedData = getSeedData();
    
    // Seed Users
    if (seedData.users && seedData.users.length > 0) {
      await UserModel.insertMany(seedData.users);
    }
    
    // Seed Producers
    if (seedData.producers && seedData.producers.length > 0) {
      await ProducerProfileModel.insertMany(seedData.producers);
    }
    
    // Seed Buyers
    if (seedData.buyers && seedData.buyers.length > 0) {
      await BuyerProfileModel.insertMany(seedData.buyers);
    }
    
    // Seed Products
    if (seedData.products && seedData.products.length > 0) {
      await ProductModel.insertMany(seedData.products);
    }
    
    // Seed Orders
    if (seedData.orders && seedData.orders.length > 0) {
      await OrderModel.insertMany(seedData.orders);
    }
    
    // Seed Reviews
    if (seedData.reviews && seedData.reviews.length > 0) {
      await ReviewModel.insertMany(seedData.reviews);
    }
    
    // Seed Notifications
    if (seedData.notifications && seedData.notifications.length > 0) {
      await NotificationModel.insertMany(seedData.notifications);
    }
    
    console.log('Database successfully seeded!');
  }
};

// Deprecated JSON helpers (for safety during migration)
export const getDb = (): DatabaseSchema => {
  console.warn('Warning: getDb() is deprecated and should not be used with MongoDB migration.');
  return {
    users: [],
    producers: [],
    buyers: [],
    products: [],
    orders: [],
    reviews: [],
    notifications: []
  };
};

export const writeDb = (data: DatabaseSchema): void => {
  console.warn('Warning: writeDb() is deprecated and should not be used with MongoDB migration.');
};

// Authentication Utilities
export const hashPassword = (password: string): string => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Notification Helpers (Updated for MongoDB)
export const addNotification = async (
  userId: string, 
  title: string, 
  message: string, 
  type: Notification['type'] = 'info'
) => {
  await dbConnect();
  const newNotif = new NotificationModel({
    id: `notif_${crypto.randomUUID()}`,
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString()
  });
  await newNotif.save();
  return newNotif.toObject();
};
