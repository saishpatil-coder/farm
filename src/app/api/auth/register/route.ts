import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbConnectedAndSeeded, hashPassword } from '@/lib/db';
import { 
  User as UserModel, 
  ProducerProfile as ProducerProfileModel, 
  BuyerProfile as BuyerProfileModel 
} from '@/lib/models';
import { loginUser } from '@/lib/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10}$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { name, email, password, role, ...profileDetails } = body || {};

    name = typeof name === 'string' ? name.trim() : '';
    email = typeof email === 'string' ? email.trim().toLowerCase() : '';
    password = typeof password === 'string' ? password : '';
    role = typeof role === 'string' ? role.trim() : '';

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: 'Name, email, password, and account type are required.' },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json(
        { error: 'Full name must be at least 2 characters long.' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (role !== 'producer' && role !== 'consumer') {
      return NextResponse.json(
        { error: 'Invalid account role. Must be Buyer or Farmer.' },
        { status: 400 }
      );
    }

    // Additional validations for Producer
    if (role === 'producer') {
      const mob = profileDetails.mobileNumber ? String(profileDetails.mobileNumber).trim() : '';
      if (mob && !MOBILE_REGEX.test(mob)) {
        return NextResponse.json(
          { error: 'Mobile number must be a valid 10-digit number.' },
          { status: 400 }
        );
      }

      if (!profileDetails.farmerId || String(profileDetails.farmerId).trim().length < 3) {
        return NextResponse.json(
          { error: 'Government Farmer Registration ID is required for producers.' },
          { status: 400 }
        );
      }

      if (!profileDetails.aadhaarNumber || String(profileDetails.aadhaarNumber).trim().length < 4) {
        return NextResponse.json(
          { error: 'Aadhaar Card Number is required for identity verification.' },
          { status: 400 }
        );
      }
    }

    await ensureDbConnectedAndSeeded();
    
    // Check if email already exists
    const emailExists = await UserModel.findOne({ email });
    if (emailExists) {
      return NextResponse.json(
        { error: 'This email address is already registered. Please sign in instead.' },
        { status: 409 }
      );
    }

    const userId = `usr_${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);

    const newUser = new UserModel({
      id: userId,
      name,
      email,
      passwordHash,
      role
    });

    await newUser.save();

    if (role === 'producer') {
      const newProducer = new ProducerProfileModel({
        userId,
        fullName: profileDetails.fullName ? String(profileDetails.fullName).trim() : name,
        profilePicture: profileDetails.profilePicture || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
        farmerId: String(profileDetails.farmerId).trim(),
        aadhaarNumber: String(profileDetails.aadhaarNumber).trim(),
        mobileNumber: profileDetails.mobileNumber ? String(profileDetails.mobileNumber).trim() : '',
        email,
        state: profileDetails.state ? String(profileDetails.state).trim() : '',
        district: profileDetails.district ? String(profileDetails.district).trim() : '',
        village: profileDetails.village ? String(profileDetails.village).trim() : '',
        pinCode: profileDetails.pinCode ? String(profileDetails.pinCode).trim() : '',
        gpsLocation: profileDetails.gpsLocation ? String(profileDetails.gpsLocation).trim() : '',
        farmingExperience: Number(profileDetails.farmingExperience) || 0,
        farmDescription: profileDetails.farmDescription ? String(profileDetails.farmDescription).trim() : '',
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

    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: userId,
        name,
        email,
        role
      }
    });

  } catch (error) {
    console.error('Registration API error:', error);
    return NextResponse.json(
      { error: 'An internal server error occurred during registration. Please try again.' },
      { status: 500 }
    );
  }
}
