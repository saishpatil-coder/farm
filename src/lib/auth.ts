import { cookies } from 'next/headers';
import dbConnect from './mongodb';
import { User as UserModel } from './models';
import { User } from './db';

export async function getCurrentUser(): Promise<User | null> {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('session_user_id')?.value;
    if (!userId) return null;
    
    await dbConnect();
    const user = await UserModel.findOne({ id: userId });
    if (!user) return null;

    // Convert document to plain object and cast to User interface
    return user.toObject() as User;
  } catch (error) {
    console.error('Failed to get current user:', error);
    return null;
  }
}

export async function loginUser(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set('session_user_id', userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/'
  });
}

export async function logoutUser(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('session_user_id');
}
