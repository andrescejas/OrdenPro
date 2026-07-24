const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080';

const app = initializeApp({ projectId: 'demo-project' });
const db = getFirestore(app);

async function check() {
  const snapshot = await db.collection('work_orders').get();
  snapshot.forEach(doc => {
    console.log(doc.id, '=>', doc.data().title, 'tenant:', doc.data().tenant_id, 'status:', doc.data().status);
  });
}

check().catch(console.error);
