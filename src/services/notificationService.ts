import { db, collection, addDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id?: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: any;
  readBy?: string[];
  targetRoles?: string[];
}

export const createNotification = async (
  title: string,
  message: string,
  type: NotificationType = 'info',
  targetRoles: string[] = ['admin', 'teacher', 'student']
) => {
  try {
    await addDoc(collection(db, 'notifications'), {
      title,
      message,
      type,
      targetRoles,
      createdAt: serverTimestamp(),
      readBy: []
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notifications');
  }
};
