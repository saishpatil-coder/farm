import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { ensureDbConnectedAndSeeded } from '@/lib/db';
import { 
  User as UserModel, 
  ProducerProfile as ProducerProfileModel, 
  BuyerProfile as BuyerProfileModel 
} from '@/lib/models';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ user: null });
    }

    await ensureDbConnectedAndSeeded();
    let profile = null;

    if (user.role === 'producer') {
      const doc = await ProducerProfileModel.findOne({ userId: user.id });
      profile = doc ? doc.toObject() : null;
    } else if (user.role === 'consumer') {
      const doc = await BuyerProfileModel.findOne({ userId: user.id });
      profile = doc ? doc.toObject() : null;
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      profile
    });
  } catch (error) {
    console.error('API /api/auth/me GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const body = await request.json();
    const { name, ...profileData } = body;

    // Update user display name if changed
    if (name) {
      await UserModel.updateOne({ id: user.id }, { $set: { name } });
    }

    if (user.role === 'producer') {
      const existing = await ProducerProfileModel.findOne({ userId: user.id });
      if (existing) {
        await ProducerProfileModel.updateOne(
          { userId: user.id },
          {
            $set: {
              ...profileData,
              userId: user.id, // Ensure ID is not overwritten
              email: user.email // Ensure email is not overwritten
            }
          }
        );
      } else {
        // Create profile if missing
        const newProducer = new ProducerProfileModel({
          userId: user.id,
          fullName: profileData.fullName || name || user.name,
          profilePicture: profileData.profilePicture || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
          farmerId: profileData.farmerId || `FARM-REG-${Math.floor(1000 + Math.random() * 9000)}`,
          aadhaarNumber: profileData.aadhaarNumber || 'XXXX-XXXX-XXXX',
          mobileNumber: profileData.mobileNumber || '',
          email: user.email,
          state: profileData.state || '',
          district: profileData.district || '',
          village: profileData.village || '',
          pinCode: profileData.pinCode || '',
          gpsLocation: profileData.gpsLocation || '',
          farmingExperience: Number(profileData.farmingExperience) || 0,
          farmDescription: profileData.farmDescription || '',
          verificationStatus: 'Pending',
          ratings: 0,
          reviewsCount: 0
        });
        await newProducer.save();
      }
    } else if (user.role === 'consumer') {
      const existing = await BuyerProfileModel.findOne({ userId: user.id });
      if (existing) {
        await BuyerProfileModel.updateOne(
          { userId: user.id },
          {
            $set: {
              ...profileData,
              userId: user.id
            }
          }
        );
      } else {
        const newBuyer = new BuyerProfileModel({
          userId: user.id,
          savedAddresses: profileData.savedAddresses || [],
          wishlist: profileData.wishlist || []
        });
        await newBuyer.save();
      }
    }

    // Fetch and return the updated state
    const updatedUserDoc = await UserModel.findOne({ id: user.id });
    const updatedUser = updatedUserDoc ? updatedUserDoc.toObject() : null;
    
    let updatedProfile = null;
    if (user.role === 'producer') {
      const doc = await ProducerProfileModel.findOne({ userId: user.id });
      updatedProfile = doc ? doc.toObject() : null;
    } else if (user.role === 'consumer') {
      const doc = await BuyerProfileModel.findOne({ userId: user.id });
      updatedProfile = doc ? doc.toObject() : null;
    }

    return NextResponse.json({
      user: updatedUser ? {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role
      } : null,
      profile: updatedProfile
    });

  } catch (error) {
    console.error('API /api/auth/me PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
