import { NextResponse } from 'next/server';
import { ensureDbConnectedAndSeeded } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { 
  Product as ProductModel, 
  ProducerProfile as ProducerProfileModel, 
  Review as ReviewModel 
} from '@/lib/models';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await ensureDbConnectedAndSeeded();

    const productDoc = await ProductModel.findOne({ id });
    if (!productDoc) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    const product = productDoc.toObject();

    // Get farmer profile
    const farmerDoc = await ProducerProfileModel.findOne({ userId: product.producerId });
    const farmer = farmerDoc ? farmerDoc.toObject() : null;

    // Get reviews for this product
    const reviewsDocs = await ReviewModel.find({ productId: id }).sort({ createdAt: -1 });
    const reviews = reviewsDocs.map(d => d.toObject());

    // Get similar products in the same category (excluding current)
    const similarProductsDocs = await ProductModel.find({ 
      category: product.category, 
      id: { $ne: id } 
    }).limit(4);
    const similarProducts = similarProductsDocs.map(d => d.toObject());

    return NextResponse.json({
      product,
      farmer,
      reviews,
      similarProducts
    });

  } catch (error) {
    console.error('API /api/products/[id] GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== 'producer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const product = await ProductModel.findOne({ id });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (product.producerId !== user.id) {
      return NextResponse.json({ error: 'Forbidden. You do not own this product.' }, { status: 403 });
    }

    const body = await request.json();
    const quantityAvailable = body.quantityAvailable !== undefined ? Number(body.quantityAvailable) : product.quantityAvailable;

    // Recalculate stock status
    const stockStatus = quantityAvailable <= 0
      ? 'Out of Stock'
      : quantityAvailable <= 10
        ? 'Low Stock'
        : 'In Stock';

    // Apply updates (excluding protected fields)
    Object.assign(product, body, {
      id, // Protect ID
      producerId: product.producerId, // Protect ownership
      quantityAvailable,
      stockStatus
    });

    await product.save();

    return NextResponse.json({ product: product.toObject() });

  } catch (error) {
    console.error('API /api/products/[id] PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user || user.role !== 'producer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const product = await ProductModel.findOne({ id });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (product.producerId !== user.id) {
      return NextResponse.json({ error: 'Forbidden. You do not own this product.' }, { status: 403 });
    }

    await ProductModel.deleteOne({ id });

    return NextResponse.json({ success: true, message: 'Product deleted successfully' });

  } catch (error) {
    console.error('API /api/products/[id] DELETE error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
