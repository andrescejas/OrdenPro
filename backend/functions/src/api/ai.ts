import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { TranslateDiagnosisRequest, GenerateReminderRequest } from '@tallerflow/shared';

// Initialize Gemini API
// En producción, esto debería obtenerse de Secret Manager de Firebase
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const translateDiagnosis = onCall({
  cors: true,
  enforceAppCheck: false // Para MVP / desarrollo local
}, async (request) => {
  // Verificar autenticación
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Debe estar autenticado para usar este servicio');
  }

  const data = request.data as TranslateDiagnosisRequest;
  
  if (!data.rawDiagnosis) {
    throw new HttpsError('invalid-argument', 'Falta el diagnóstico original');
  }

  try {
    // Usamos gemini-1.5-flash por ser rápido y eficiente para texto
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Actúa como un editor técnico profesional para el rubro ${data.tenantIndustry || 'Automotor'}.
Tu objetivo es corregir la ortografía, gramática y mejorar la redacción del siguiente diagnóstico técnico informal dictado por un operario.
Estructura la respuesta de manera clara, usando un tono formal y técnico, adecuado para presentarlo a un cliente. 
No inventes hechos ni añadas diagnósticos que no estén mencionados en el texto original.

Diagnóstico Original:
"${data.rawDiagnosis}"

Diagnóstico Formalizado:`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return {
      success: true,
      formalDiagnosis: text.trim()
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback (FR-30)
    return {
      success: false,
      formalDiagnosis: `[PENDIENTE DE REVISIÓN MANUAL]\n\n${data.rawDiagnosis}`,
      error: "Error en el servicio de Inteligencia Artificial"
    };
  }
});

export const generateReminder = onCall({
  cors: true,
  enforceAppCheck: false
}, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Debe estar autenticado para usar este servicio');
  }

  const data = request.data as GenerateReminderRequest;

  if (!data.assetIdentifier || !data.clientName) {
    throw new HttpsError('invalid-argument', 'Faltan datos del cliente o activo');
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Actúa como el asistente de atención al cliente de una empresa del rubro ${data.tenantIndustry || 'Automotor'}.
Redacta un mensaje persuasivo, amable y profesional para enviar por WhatsApp al cliente ${data.clientName}.
El motivo del mensaje es recordarle que su equipo/vehículo con identificador "${data.assetIdentifier}" está próximo a requerir su servicio de mantenimiento preventivo.
El mensaje debe ser corto, directo, y sugerirle que se ponga en contacto para agendar un turno.
No incluyas corchetes ni texto para rellenar, asume que el mensaje está listo para enviarse.

Mensaje sugerido:`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return {
      success: true,
      reminderText: text.trim()
    };
  } catch (error) {
    console.error("Gemini API Error (Reminder):", error);
    // Fallback
    return {
      success: false,
      reminderText: `Hola ${data.clientName}, le escribimos para recordarle que su equipo/vehículo ${data.assetIdentifier} requiere servicio pronto. Por favor contáctenos para agendar un turno.`,
      error: "Error en el servicio de Inteligencia Artificial"
    };
  }
});
