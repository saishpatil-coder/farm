import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { ensureDbConnectedAndSeeded } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { 
  Product as ProductModel, 
  ProducerProfile as ProducerProfileModel 
} from '@/lib/models';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    await ensureDbConnectedAndSeeded();

    const filter: any = {};

    // 1. Search Query Filter
    const query = searchParams.get('query');
    if (query) {
      const regex = new RegExp(query, 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { subcategory: regex },
        { producerName: regex }
      ];
    }

    // 2. Category Filter
    const category = searchParams.get('category');
    if (category && category !== 'All') {
      filter.category = new RegExp(`^${category}$`, 'i');
    }

    // 3. Producer Filter
    const producerId = searchParams.get('producerId');
    if (producerId) {
      filter.producerId = producerId;
    }

    // 4. Price Range Filter
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    // 5. State / Location Filter
    const state = searchParams.get('state');
    if (state && state !== 'All') {
      filter.producerLocation = new RegExp(state, 'i');
    }

    // 6. Organic Filter
    const organic = searchParams.get('organic');
    if (organic === 'true') {
      filter.isOrganic = true;
    } else if (organic === 'false') {
      filter.isOrganic = false;
    }

    // 7. Freshness Filter
    const freshness = searchParams.get('freshness');
    if (freshness && freshness !== 'All') {
      filter.freshness = new RegExp(`^${freshness}$`, 'i');
    }

    // 8. Rating Filter
    const minRating = searchParams.get('rating');
    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    // 9. Sorting
    const sortOption: any = {};
    const sort = searchParams.get('sort');
    if (sort) {
      switch (sort) {
        case 'priceAsc':
          sortOption.price = 1;
          break;
        case 'priceDesc':
          sortOption.price = -1;
          break;
        case 'newest':
          sortOption.harvestDate = -1;
          break;
        case 'ratingDesc':
          sortOption.rating = -1;
          break;
        case 'popularity':
          sortOption.reviewsCount = -1;
          break;
        default:
          break;
      }
    }

    // 10. Pagination
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 24;
    const startIndex = (page - 1) * limit;

    const totalCount = await ProductModel.countDocuments(filter);
    const paginatedProductsDocs = await ProductModel.find(filter)
      .sort(sortOption)
      .skip(startIndex)
      .limit(limit);

    const paginatedProducts = paginatedProductsDocs.map(d => d.toObject());

    return NextResponse.json({
      products: paginatedProducts,
      pagination: {
        total: totalCount,
        page,
        limit,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('API /api/products GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'producer') {
      return NextResponse.json({ error: 'Unauthorized. Only farmers can upload products.' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const producer = await ProducerProfileModel.findOne({ userId: user.id });
    if (!producer) {
      return NextResponse.json({ error: 'Producer profile not found' }, { status: 404 });
    }

    const body = await request.json();
    const {
      name,
      images,
      category,
      subcategory,
      description,
      quantityAvailable,
      price,
      unit,
      harvestDate,
      isOrganic,
      deliveryAvailable,
      freshness
    } = body;

    if (!name || !category || !price || !unit || quantityAvailable === undefined) {
      return NextResponse.json({ error: 'Missing required product fields' }, { status: 400 });
    }

    // Determine stock status based on quantity
    const stockStatus = quantityAvailable <= 0
      ? 'Out of Stock'
      : quantityAvailable <= 10
        ? 'Low Stock'
        : 'In Stock';

    const newProduct = new ProductModel({
      id: `prod_${crypto.randomUUID()}`,
      name,
      images: images && images.length > 0 ? images : ['https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=600&q=80'],
      category,
      subcategory: subcategory || category,
      description: description || '',
      quantityAvailable: Number(quantityAvailable),
      price: Number(price),
      unit,
      harvestDate: harvestDate || new Date().toISOString().split('T')[0],
      isOrganic: !!isOrganic,
      stockStatus,
      deliveryAvailable: deliveryAvailable !== undefined ? !!deliveryAvailable : true,
      producerId: user.id,
      producerName: producer.fullName,
      producerLocation: `${producer.village}, ${producer.district}, ${producer.state}`,
      freshness: freshness || 'Freshly Harvested',
      rating: 0,
      reviewsCount: 0
    });

    await newProduct.save();

    return NextResponse.json({ product: newProduct.toObject() });

  } catch (error) {
    console.error('API /api/products POST error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
