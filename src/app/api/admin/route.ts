import { NextResponse } from 'next/server';
import { ensureDbConnectedAndSeeded, addNotification } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { 
  User as UserModel, 
  ProducerProfile as ProducerProfileModel, 
  BuyerProfile as BuyerProfileModel, 
  Product as ProductModel, 
  Order as OrderModel 
} from '@/lib/models';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access only.' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();

    const totalUsers = await UserModel.countDocuments();
    const totalProducers = await ProducerProfileModel.countDocuments();
    const totalBuyers = await BuyerProfileModel.countDocuments();
    const totalProducts = await ProductModel.countDocuments();
    const totalOrders = await OrderModel.countDocuments();

    // Calculate revenue from completed or paid orders
    const paidOrders = await OrderModel.find({
      orderStatus: { $ne: 'Cancelled' },
      paymentStatus: 'Paid'
    });
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);

    const pendingProducersDocs = await ProducerProfileModel.find({ verificationStatus: 'Pending' });
    const pendingProducers = pendingProducersDocs.map(d => d.toObject());

    const allProducersDocs = await ProducerProfileModel.find({});
    const allProducers = allProducersDocs.map(d => d.toObject());

    const allBuyersDocs = await UserModel.find({ role: 'consumer' });
    const allBuyers = allBuyersDocs.map(d => d.toObject());

    const ordersDocs = await OrderModel.find({});
    const orders = ordersDocs.map(d => d.toObject());

    return NextResponse.json({
      stats: {
        totalUsers,
        totalProducers,
        totalBuyers,
        totalProducts,
        totalOrders,
        totalRevenue
      },
      pendingProducers,
      allProducers,
      allBuyers,
      orders
    });

  } catch (error) {
    console.error('API /api/admin GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access only.' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const { producerId, status } = await request.json();

    if (!producerId || !status || (status !== 'Verified' && status !== 'Rejected')) {
      return NextResponse.json({ error: 'Missing or invalid parameters' }, { status: 400 });
    }

    const producer = await ProducerProfileModel.findOneAndUpdate(
      { userId: producerId },
      { $set: { verificationStatus: status } },
      { new: true }
    );

    if (!producer) {
      return NextResponse.json({ error: 'Producer profile not found' }, { status: 404 });
    }

    // Send notification to farmer
    const title = status === 'Verified' ? 'Profile Verified!' : 'Profile Verification Rejected';
    const message = status === 'Verified'
      ? 'Congratulations! Your profile has been verified by the administrator. A verification badge has been added to your listings.'
      : 'We were unable to verify your profile details. Please review your submitted ID and address details and update them.';
    
    await addNotification(
      producerId,
      title,
      message,
      status === 'Verified' ? 'success' : 'error'
    );

    return NextResponse.json({
      success: true,
      message: `Farmer status updated to ${status}`,
      producer: producer.toObject()
    });

  } catch (error) {
    console.error('API /api/admin PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
