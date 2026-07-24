import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// Start working on a work order (APROBADO -> EN_REPARACION)
export const startWorkOrder = onCall(async (request) => {
  const { auth, data } = request;

  if (!auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated.');
  }

  // Hack para desarrollo local (emuladores)
  let tenantId = auth.token.tenant_id as string | undefined;
  if (!tenantId) {
    tenantId = 'demo-tenant-local';
  }
  const workOrderId = data.workOrderId;

  if (!tenantId || !workOrderId) {
    throw new HttpsError('invalid-argument', 'Missing tenant_id or workOrderId.');
  }

  const db = admin.firestore();
  const woRef = db.collection('work_orders').doc(workOrderId);

  try {
    await db.runTransaction(async (t) => {
      const woDoc = await t.get(woRef);
      if (!woDoc.exists) {
        throw new HttpsError('not-found', 'Work order not found.');
      }

      const woData = woDoc.data();
      if (woData?.tenant_id !== tenantId) {
        throw new HttpsError('permission-denied', 'Unauthorized access to this work order.');
      }

      if (woData?.status !== 'APROBADO') {
        throw new HttpsError('failed-precondition', 'Work order must be in APROBADO status to start.');
      }

      t.update(woRef, {
        status: 'EN_REPARACION',
        updated_at: new Date().toISOString(),
      });
      
      // Audit log
      const auditRef = db.collection('work_order_events').doc();
      t.set(auditRef, {
        work_order_id: workOrderId,
        tenant_id: tenantId,
        user_uid: auth.uid,
        action: 'STATUS_CHANGE',
        old_value: 'APROBADO',
        new_value: 'EN_REPARACION',
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', error.message);
  }
});

// Toggle pause flag on a work order
export const toggleWorkOrderPause = onCall(async (request) => {
  const { auth, data } = request;

  if (!auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated.');
  }

  // Hack para desarrollo local (emuladores)
  let tenantId = auth.token.tenant_id as string | undefined;
  if (!tenantId) {
    tenantId = 'demo-tenant-local';
  }
  const workOrderId = data.workOrderId;
  const isPaused = data.isPaused; // boolean

  if (!tenantId || !workOrderId || typeof isPaused !== 'boolean') {
    throw new HttpsError('invalid-argument', 'Missing parameters.');
  }

  const db = admin.firestore();
  const woRef = db.collection('work_orders').doc(workOrderId);

  try {
    await db.runTransaction(async (t) => {
      const woDoc = await t.get(woRef);
      if (!woDoc.exists) {
        throw new HttpsError('not-found', 'Work order not found.');
      }

      const woData = woDoc.data();
      if (woData?.tenant_id !== tenantId) {
        throw new HttpsError('permission-denied', 'Unauthorized access to this work order.');
      }

      if (woData?.status !== 'EN_REPARACION') {
        throw new HttpsError('failed-precondition', 'Work order must be EN_REPARACION to pause/resume.');
      }

      t.update(woRef, {
        is_paused: isPaused,
        updated_at: new Date().toISOString(),
      });
      
      // Audit log
      const auditRef = db.collection('work_order_events').doc();
      t.set(auditRef, {
        work_order_id: workOrderId,
        tenant_id: tenantId,
        user_uid: auth.uid,
        action: 'TOGGLE_PAUSE',
        old_value: !isPaused,
        new_value: isPaused,
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { success: true };
  } catch (error: any) {
    console.error('toggleWorkOrderPause ERROR:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', error.message);
  }
});

// Finish work order (EN_REPARACION -> LISTO_PARA_ENTREGAR)
export const finishWorkOrder = onCall(async (request) => {
  const { auth, data } = request;

  if (!auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated.');
  }

  // Hack para desarrollo local (emuladores)
  let tenantId = auth.token.tenant_id as string | undefined;
  if (!tenantId) {
    tenantId = 'demo-tenant-local';
  }
  const workOrderId = data.workOrderId;

  if (!tenantId || !workOrderId) {
    throw new HttpsError('invalid-argument', 'Missing tenant_id or workOrderId.');
  }

  const db = admin.firestore();
  const woRef = db.collection('work_orders').doc(workOrderId);

  try {
    await db.runTransaction(async (t) => {
      const woDoc = await t.get(woRef);
      if (!woDoc.exists) {
        throw new HttpsError('not-found', 'Work order not found.');
      }

      const woData = woDoc.data();
      if (woData?.tenant_id !== tenantId) {
        throw new HttpsError('permission-denied', 'Unauthorized access to this work order.');
      }

      if (woData?.status !== 'EN_REPARACION') {
        throw new HttpsError('failed-precondition', 'Work order must be in EN_REPARACION status to finish.');
      }

      t.update(woRef, {
        status: 'LISTO_PARA_ENTREGAR',
        is_paused: false, // Ensure pause flag is cleared
        updated_at: new Date().toISOString(),
      });
      
      // Audit log
      const auditRef = db.collection('work_order_events').doc();
      t.set(auditRef, {
        work_order_id: workOrderId,
        tenant_id: tenantId,
        user_uid: auth.uid,
        action: 'STATUS_CHANGE',
        old_value: 'EN_REPARACION',
        new_value: 'LISTO_PARA_ENTREGAR',
        timestamp: FieldValue.serverTimestamp(),
      });
    });

    return { success: true };
  } catch (error: any) {
    console.error('finishWorkOrder ERROR:', error);
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', error.message);
  }
});

// Deliver work order to client (LISTO_PARA_ENTREGAR -> ENTREGADO)
export const deliverWorkOrder = onCall(async (request) => {
  const { auth, data } = request;

  if (!auth) {
    throw new HttpsError('unauthenticated', 'User must be authenticated.');
  }

  // Hack para desarrollo local (emuladores)
  let tenantId = auth.token.tenant_id as string | undefined;
  if (!tenantId) {
    tenantId = 'demo-tenant-local';
  }
  const workOrderId = data.workOrderId;

  if (!tenantId || !workOrderId) {
    throw new HttpsError('invalid-argument', 'Missing tenant_id or workOrderId.');
  }

  const db = admin.firestore();
  const woRef = db.collection('work_orders').doc(workOrderId);

  try {
    await db.runTransaction(async (t) => {
      const woDoc = await t.get(woRef);
      if (!woDoc.exists) {
        throw new HttpsError('not-found', 'Work order not found.');
      }

      const woData = woDoc.data();
      if (woData?.tenant_id !== tenantId) {
        throw new HttpsError('permission-denied', 'Unauthorized access to this work order.');
      }

      if (woData?.status !== 'LISTO_PARA_ENTREGAR') {
        throw new HttpsError('failed-precondition', 'Work order must be in LISTO_PARA_ENTREGAR status to deliver.');
      }

      t.update(woRef, {
        status: 'ENTREGADO',
        updated_at: new Date().toISOString(),
      });
      
      // Audit log
      const auditRef = db.collection('work_order_events').doc();
      t.set(auditRef, {
        work_order_id: workOrderId,
        tenant_id: tenantId,
        user_uid: auth.uid,
        action: 'STATUS_CHANGE',
        old_value: 'LISTO_PARA_ENTREGAR',
        new_value: 'ENTREGADO',
        timestamp: FieldValue.serverTimestamp(),
      });

      // Cálculo predictivo de próximo servicio (FR-31)
      if (woData.asset_id) {
        const nextDate = new Date();
        nextDate.setMonth(nextDate.getMonth() + 6); // Heurística simple MVP: 6 meses
        const assetRef = db.collection('assets').doc(woData.asset_id);
        t.update(assetRef, {
          nextServiceDate: nextDate.toISOString()
        });
      }
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof HttpsError) throw error;
    throw new HttpsError('internal', error.message);
  }
});
