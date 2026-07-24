import * as admin from 'firebase-admin';

admin.initializeApp();

// Export API functions
export * from './api/users';
export * from './api/ai';
export * from './api/workOrders';
