import mongoose, { Schema, Document } from 'mongoose';

// Address Schema Definition
const AddressSchema = new Schema({
  fullName: { type: String, required: true },
  mobileNumber: { type: String, required: true },
  state: { type: String, required: true },
  district: { type: String, required: true },
  village: { type: String, required: true },
  pinCode: { type: String, required: true },
  streetAddress: { type: String }
}, { _id: false });

// User Schema Definition
const UserSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: ['producer', 'consumer', 'admin'] }
});

// Producer Profile Schema Definition
const ProducerProfileSchema = new Schema({
  userId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  profilePicture: { type: String, default: '' },
  farmerId: { type: String, default: '' },
  aadhaarNumber: { type: String, default: '' },
  mobileNumber: { type: String, default: '' },
  email: { type: String, required: true },
  state: { type: String, default: '' },
  district: { type: String, default: '' },
  village: { type: String, default: '' },
  pinCode: { type: String, default: '' },
  gpsLocation: { type: String, default: '' },
  farmingExperience: { type: Number, default: 0 },
  farmDescription: { type: String, default: '' },
  verificationStatus: { type: String, enum: ['Verified', 'Pending', 'Rejected'], default: 'Pending' },
  ratings: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 }
});

// Buyer Profile Schema Definition
const BuyerProfileSchema = new Schema({
  userId: { type: String, required: true, unique: true },
  savedAddresses: { type: [AddressSchema], default: [] },
  wishlist: { type: [String], default: [] }
});

// Product Schema Definition
const ProductSchema = new Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  images: { type: [String], default: [] },
  category: { type: String, required: true },
  subcategory: { type: String, default: '' },
  description: { type: String, default: '' },
  quantityAvailable: { type: Number, required: true, default: 0 },
  price: { type: Number, required: true },
  unit: { type: String, required: true },
  harvestDate: { type: String, default: '' },
  isOrganic: { type: Boolean, default: false },
  stockStatus: { type: String, enum: ['In Stock', 'Low Stock', 'Out of Stock'], default: 'In Stock' },
  deliveryAvailable: { type: Boolean, default: true },
  producerId: { type: String, required: true },
  producerName: { type: String, default: '' },
  producerLocation: { type: String, default: '' },
  freshness: { type: String, default: '' },
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 }
});

// Order Item Schema Definition
const OrderItemSchema = new Schema({
  productId: { type: String, required: true },
  productName: { type: String, required: true },
  productImage: { type: String, default: '' },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  unit: { type: String, required: true },
  producerId: { type: String, required: true }
}, { _id: false });

// Order Schema Definition
const OrderSchema = new Schema({
  id: { type: String, required: true, unique: true },
  buyerId: { type: String, required: true },
  buyerName: { type: String, required: true },
  buyerMobile: { type: String, default: '' },
  items: { type: [OrderItemSchema], required: true },
  subtotal: { type: Number, required: true },
  deliveryCharge: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  shippingAddress: { type: AddressSchema, required: true },
  paymentMethod: { type: String, enum: ['COD', 'UPI', 'Card', 'Net Banking'], default: 'COD' },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  orderStatus: { type: String, enum: ['Pending', 'Accepted', 'Shipped', 'Delivered', 'Cancelled'], default: 'Pending' },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() }
});

// Review Schema Definition
const ReviewSchema = new Schema({
  id: { type: String, required: true, unique: true },
  productId: { type: String, required: true },
  buyerId: { type: String, required: true },
  buyerName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  images: { type: [String], default: [] },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

// Notification Schema Definition
const NotificationSchema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

// Compile Models
export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const ProducerProfile = mongoose.models.ProducerProfile || mongoose.model('ProducerProfile', ProducerProfileSchema);
export const BuyerProfile = mongoose.models.BuyerProfile || mongoose.model('BuyerProfile', BuyerProfileSchema);
export const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
