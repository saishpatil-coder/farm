import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbConnectedAndSeeded, addNotification } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { 
  Review as ReviewModel, 
  Product as ProductModel, 
  ProducerProfile as ProducerProfileModel 
} from '@/lib/models';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'consumer') {
      return NextResponse.json({ error: 'Unauthorized. Only buyers can review products.' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const { productId, rating, comment, images } = await request.json();

    if (!productId || rating === undefined || !comment) {
      return NextResponse.json({ error: 'Missing review fields' }, { status: 400 });
    }

    const product = await ProductModel.findOne({ id: productId });
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const newReview = new ReviewModel({
      id: `rev_${crypto.randomUUID()}`,
      productId,
      buyerId: user.id,
      buyerName: user.name,
      rating: Number(rating),
      comment,
      images,
      createdAt: new Date().toISOString()
    });

    await newReview.save();

    // Recalculate product rating
    const productReviews = await ReviewModel.find({ productId });
    const avgProductRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    product.rating = parseFloat(avgProductRating.toFixed(1));
    product.reviewsCount = productReviews.length;
    await product.save();

    // Recalculate producer rating
    const producerProducts = await ProductModel.find({ producerId: product.producerId });
    const prodIds = producerProducts.map(p => p.id);
    const producerReviews = await ReviewModel.find({ productId: { $in: prodIds } });
    
    const avgProducerRating = producerReviews.length > 0 
      ? producerReviews.reduce((sum, r) => sum + r.rating, 0) / producerReviews.length
      : 0;

    await ProducerProfileModel.updateOne(
      { userId: product.producerId },
      { 
        $set: { 
          ratings: parseFloat(avgProducerRating.toFixed(1)), 
          reviewsCount: producerReviews.length 
        } 
      }
    );

    // Notify farmer about new review
    await addNotification(
      product.producerId,
      'New Review Received',
      `Your product "${product.name}" received a ${rating}-star review from ${user.name}.`,
      'info'
    );

    return NextResponse.json({ review: newReview.toObject() });

  } catch (error) {
    console.error('API /api/reviews POST error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
