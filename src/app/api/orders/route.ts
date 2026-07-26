import { NextResponse } from 'next/server';
import { ensureDbConnectedAndSeeded, addNotification } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { 
  Order as OrderModel, 
  Product as ProductModel 
} from '@/lib/models';
import { Order, OrderItem } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();

    if (user.role === 'admin') {
      const ordersDocs = await OrderModel.find({}).sort({ createdAt: -1 });
      return NextResponse.json({ orders: ordersDocs.map(d => d.toObject()) });
    }

    if (user.role === 'consumer') {
      const ordersDocs = await OrderModel.find({ buyerId: user.id }).sort({ createdAt: -1 });
      return NextResponse.json({ orders: ordersDocs.map(d => d.toObject()) });
    }

    if (user.role === 'producer') {
      const ordersDocs = await OrderModel.find({ 'items.producerId': user.id }).sort({ createdAt: -1 });
      return NextResponse.json({ orders: ordersDocs.map(d => d.toObject()) });
    }

    return NextResponse.json({ orders: [] });

  } catch (error) {
    console.error('API /api/orders GET error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'consumer') {
      return NextResponse.json({ error: 'Unauthorized. Only buyers can place orders.' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const body = await request.json();
    const { items, shippingAddress, paymentMethod } = body as {
      items: { productId: string; quantity: number }[];
      shippingAddress: any;
      paymentMethod: Order['paymentMethod'];
    };

    if (!items || items.length === 0 || !shippingAddress || !paymentMethod) {
      return NextResponse.json({ error: 'Missing order details' }, { status: 400 });
    }

    const orderItems: OrderItem[] = [];
    let subtotal = 0;
    const productsToUpdate = [];

    // Validate stock and build order items
    for (const item of items) {
      const product = await ProductModel.findOne({ id: item.productId });
      if (!product) {
        return NextResponse.json({ error: `Product with ID ${item.productId} not found` }, { status: 404 });
      }

      if (product.quantityAvailable < item.quantity) {
        return NextResponse.json({
          error: `Insufficient stock for ${product.name}. Available: ${product.quantityAvailable} ${product.unit}(s)`
        }, { status: 400 });
      }

      const itemCost = product.price * item.quantity;
      subtotal += itemCost;

      orderItems.push({
        productId: product.id,
        productName: product.name,
        productImage: product.images[0] || '',
        quantity: item.quantity,
        price: product.price,
        unit: product.unit,
        producerId: product.producerId
      });

      productsToUpdate.push({
        product,
        quantity: item.quantity
      });
    }

    // Calculate details
    const deliveryCharge = subtotal > 500 ? 0 : 50; // Free delivery for orders above ₹500
    const discount = 0; // Can apply coupons here later
    const total = subtotal + deliveryCharge - discount;

    // Deduct stock
    for (const update of productsToUpdate) {
      const prod = update.product;
      prod.quantityAvailable -= update.quantity;
      
      // Update stock status
      if (prod.quantityAvailable <= 0) {
        prod.stockStatus = 'Out of Stock';
      } else if (prod.quantityAvailable <= 10) {
        prod.stockStatus = 'Low Stock';
      } else {
        prod.stockStatus = 'In Stock';
      }

      await prod.save();

      // Send alert to farmer if stock is low
      if (prod.stockStatus === 'Low Stock' || prod.stockStatus === 'Out of Stock') {
        await addNotification(
          prod.producerId,
          'Low Stock Alert',
          `Your product "${prod.name}" has low stock (${prod.quantityAvailable} ${prod.unit} left). Please restock!`,
          'warning'
        );
      }
    }

    const orderId = `ord_${Math.floor(100000 + Math.random() * 900000)}`;
    const newOrder = new OrderModel({
      id: orderId,
      buyerId: user.id,
      buyerName: user.name,
      buyerMobile: shippingAddress.mobileNumber || '',
      items: orderItems,
      subtotal,
      deliveryCharge,
      discount,
      total,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
      orderStatus: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    await newOrder.save();

    // Notifications
    await addNotification(
      user.id,
      'Order Placed Successfully',
      `Your order ${orderId} for ₹${total} has been placed. Tracking details will be updated by the farmer.`,
      'success'
    );

    // Notify producers
    const uniqueProducerIds = Array.from(new Set(orderItems.map(i => i.producerId)));
    for (const prodId of uniqueProducerIds) {
      await addNotification(
        prodId,
        'New Order Received',
        `You have received a new order ${orderId}. Please review and update status.`,
        'info'
      );
    }

    return NextResponse.json({ order: newOrder.toObject() });

  } catch (error) {
    console.error('API /api/orders POST error:', error);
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
    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json({ error: 'Order ID and status are required' }, { status: 400 });
    }

    const order = await OrderModel.findOne({ id: orderId });
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Authorization checks
    // Buyers can only cancel pending orders
    // Producers can accept, ship, or deliver orders
    if (user.role === 'consumer') {
      if (order.buyerId !== user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (status !== 'Cancelled') {
        return NextResponse.json({ error: 'Buyers can only cancel orders' }, { status: 400 });
      }
      if (order.orderStatus !== 'Pending') {
        return NextResponse.json({ error: 'Can only cancel pending orders' }, { status: 400 });
      }
    } else if (user.role === 'producer') {
      const ownsProduct = order.items.some((item: any) => item.producerId === user.id);
      if (!ownsProduct) {
        return NextResponse.json({ error: 'Forbidden. No products in this order belong to you.' }, { status: 403 });
      }
    } else if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    order.orderStatus = status;
    order.paymentStatus = status === 'Delivered' && order.paymentMethod === 'COD' ? 'Paid' : order.paymentStatus;
    order.updatedAt = new Date().toISOString();

    await order.save();

    // Notify Buyer about status change
    await addNotification(
      order.buyerId,
      `Order Status Updated: ${status}`,
      `Your order ${order.id} status has been updated to "${status}".`,
      status === 'Delivered' ? 'success' : status === 'Cancelled' ? 'error' : 'info'
    );

    return NextResponse.json({ order: order.toObject() });

  } catch (error) {
    console.error('API /api/orders PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
