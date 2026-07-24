import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

// Valid role values
const VALID_ROLES = ['ADMIN', 'RECEPCION', 'OPERARIO'];

/**
 * inviteUser (Callable Function)
 * Admins can invite new users to their tenant.
 * Creates an auth user with a placeholder password and sends a password reset email.
 */
export const inviteUser = functions.https.onCall(async (data, context) => {
  // 1. Verify caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'El usuario no está autenticado.'
    );
  }

  // 2. Verify caller has admin role
  const callerRoles: string[] = context.auth.token.roles || [];
  if (!callerRoles.includes('ADMIN')) {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Sólo los administradores pueden invitar usuarios.'
    );
  }

  const tenantId = context.auth.token.tenant_id;
  if (!tenantId) {
    throw new functions.https.HttpsError(
      'internal',
      'El administrador no tiene un tenant_id asociado.'
    );
  }

  // 3. Extract inputs
  const { email, role } = data;
  if (!email || !role || !VALID_ROLES.includes(role)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Email o rol inválido.'
    );
  }

  try {
    // 4. Create user with a random placeholder password
    // The user will reset this via the email link
    const placeholderPassword = Math.random().toString(36).slice(-10) + 'A1!';
    
    const userRecord = await admin.auth().createUser({
      email,
      password: placeholderPassword,
      emailVerified: false,
    });

    // 5. Set custom claims (tenant_id and role)
    await admin.auth().setCustomUserClaims(userRecord.uid, {
      tenant_id: tenantId,
      roles: [role],
    });

    // 6. Generate a password reset link (acting as an invitation link)
    // NOTE: For a real production app you could use an email service (SendGrid, etc)
    // to send this link gracefully. Here we rely on Firebase's default email template 
    // or just return the link so the frontend can display/send it.
    const actionCodeSettings = {
      url: 'http://localhost:5173/login', // Change this in production
      handleCodeInApp: true,
    };
    
    const link = await admin.auth().generatePasswordResetLink(email, actionCodeSettings);

    return {
      success: true,
      message: 'Usuario creado exitosamente.',
      uid: userRecord.uid,
      resetLink: link // The admin or system can share this link
    };

  } catch (error: any) {
    console.error('Error in inviteUser:', error);
    throw new functions.https.HttpsError('internal', error.message || 'Error al crear usuario.');
  }
});

/**
 * updateUserRole (Callable Function)
 * Admins can update roles of existing users in their tenant.
 */
export const updateUserRole = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'No autenticado');
  
  const callerRoles: string[] = context.auth.token.roles || [];
  if (!callerRoles.includes('ADMIN')) {
    throw new functions.https.HttpsError('permission-denied', 'Requiere rol ADMIN');
  }

  const tenantId = context.auth.token.tenant_id;
  
  const { targetUid, roles } = data;
  if (!targetUid || !Array.isArray(roles)) {
    throw new functions.https.HttpsError('invalid-argument', 'Faltan argumentos targetUid o roles[]');
  }

  try {
    // Check if target user belongs to the same tenant
    const targetUser = await admin.auth().getUser(targetUid);
    const targetTenantId = targetUser.customClaims?.tenant_id;

    if (targetTenantId !== tenantId) {
      throw new functions.https.HttpsError('permission-denied', 'No puedes modificar usuarios de otra empresa.');
    }

    // Preserve existing custom claims and just update roles
    const currentClaims = targetUser.customClaims || {};
    await admin.auth().setCustomUserClaims(targetUid, {
      ...currentClaims,
      roles: roles
    });

    return { success: true, message: 'Roles actualizados' };
  } catch (error: any) {
    console.error('Error in updateUserRole:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

/**
 * listTenantUsers (Callable Function)
 * Admins can list all users in their tenant.
 */
export const listTenantUsers = functions.https.onCall(async (data, context) => {
  if (!context.auth) throw new functions.https.HttpsError('unauthenticated', 'No autenticado');
  
  let callerRoles: string[] = context.auth.token.roles || [];
  
  // Hack para desarrollo local (emuladores)
  if (callerRoles.length === 0 && process.env.FUNCTIONS_EMULATOR === 'true' && context.auth.token.email?.includes('admin')) {
    callerRoles = ['ADMIN'];
  }

  if (!callerRoles.includes('ADMIN')) {
    throw new functions.https.HttpsError('permission-denied', 'Requiere rol ADMIN');
  }

  let tenantId = context.auth.token.tenant_id;
  
  // Hack para desarrollo local (emuladores)
  if (!tenantId && process.env.FUNCTIONS_EMULATOR === 'true') {
    tenantId = "demo-tenant-local";
  }

  if (!tenantId) {
    throw new functions.https.HttpsError('internal', 'No tiene tenant_id');
  }

  try {
    // Note: In production with many users, pagination might be needed.
    // listUsers(1000) is sufficient for a typical SMB tenant MVP.
    const listUsersResult = await admin.auth().listUsers(1000);
    
    // Filter users belonging to this tenant, OR users without a tenant_id (created in emulator UI)
    const tenantUsers = listUsersResult.users.filter(user => 
      !user.customClaims?.tenant_id || user.customClaims?.tenant_id === tenantId
    );

    // Map to a safe frontend format
    const users = tenantUsers.map(user => {
      // Fallback for emulator: assign role based on email if no claims exist
      let roles = user.customClaims?.roles || [];
      if (roles.length === 0 && user.email) {
        if (user.email.includes('admin')) roles = ['ADMIN'];
        else if (user.email.includes('recepcion')) roles = ['RECEPCION'];
        else if (user.email.includes('operario')) roles = ['OPERARIO'];
      }

      return {
        id: user.uid,
        email: user.email || 'Sin email',
        roles: roles,
        created_at: user.metadata.creationTime || new Date().toISOString(),
      };
    });

    return { users };
  } catch (error: any) {
    console.error('Error in listTenantUsers:', error);
    throw new functions.https.HttpsError('internal', error.message || 'Error al listar usuarios');
  }
});
