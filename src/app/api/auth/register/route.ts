import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbConnectedAndSeeded, hashPassword } from '@/lib/db';
import { 
  User as UserModel, 
  ProducerProfile as ProducerProfileModel, 
  BuyerProfile as BuyerProfileModel 
} from '@/lib/models';
import { loginUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, role, ...profileDetails } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (role !== 'producer' && role !== 'consumer') {
      return NextResponse.json({ error: 'Invalid user role' }, { status: 400 });
    }

    await ensureDbConnectedAndSeeded();
    
    // Check if email already exists
    const emailExists = await UserModel.findOne({ email: email.toLowerCase() });
    if (emailExists) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 400 });
    }

    const userId = `usr_${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);

    const newUser = new UserModel({
      id: userId,
      name,
      email: email.toLowerCase(),
      passwordHash,
      role
    });

    await newUser.save();

    if (role === 'producer') {
      const newProducer = new ProducerProfileModel({
        userId,
        fullName: profileDetails.fullName || name,
        profilePicture: profileDetails.profilePicture || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
        farmerId: profileDetails.farmerId || `FARM-REG-${Math.floor(1000 + Math.random() * 9000)}`,
        aadhaarNumber: profileDetails.aadhaarNumber || 'XXXX-XXXX-XXXX',
        mobileNumber: profileDetails.mobileNumber || '',
        email: email.toLowerCase(),
        state: profileDetails.state || '',
        district: profileDetails.district || '',
        village: profileDetails.village || '',
        pinCode: profileDetails.pinCode || '',
        gpsLocation: profileDetails.gpsLocation || '',
        farmingExperience: Number(profileDetails.farmingExperience) || 0,
        farmDescription: profileDetails.farmDescription || '',
        verificationStatus: 'Pending',
        ratings: 0,
        reviewsCount: 0
      });
      await newProducer.save();
    } else {
      const newBuyer = new BuyerProfileModel({
        userId,
        savedAddresses: profileDetails.address ? [profileDetails.address] : [],
        wishlist: []
      });
      await newBuyer.save();
    }
    
    // Auto-login after registration
    await loginUser(userId);

    // Return user info (excluding password hash)
    return NextResponse.json({
      user: {
        id: userId,
        name,
        email: email.toLowerCase(),
        role
      }
    });

  } catch (error) {
    console.error('Registration API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
