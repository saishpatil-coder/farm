import { NextResponse } from 'next/server';
import { ensureDbConnectedAndSeeded } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { Notification as NotificationModel } from '@/lib/models';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureDbConnectedAndSeeded();
    const notificationsDocs = await NotificationModel.find({ userId: user.id }).sort({ createdAt: -1 });
    const notifications = notificationsDocs.map(d => d.toObject());

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('API /api/notifications GET error:', error);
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
    const { notificationId, markAll } = body;

    if (markAll) {
      await NotificationModel.updateMany(
        { userId: user.id },
        { $set: { isRead: true } }
      );
    } else if (notificationId) {
      const result = await NotificationModel.updateOne(
        { id: notificationId, userId: user.id },
        { $set: { isRead: true } }
      );
      if (result.matchedCount === 0) {
        return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
      }
    } else {
      return NextResponse.json({ error: 'Missing notificationId or markAll parameter' }, { status: 400 });
    }
    
    // Return updated notifications
    const updatedNotificationsDocs = await NotificationModel.find({ userId: user.id }).sort({ createdAt: -1 });
    const updatedNotifications = updatedNotificationsDocs.map(d => d.toObject());
    return NextResponse.json({ notifications: updatedNotifications });

  } catch (error) {
    console.error('API /api/notifications PUT error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
