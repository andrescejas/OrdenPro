import { GoogleGenerativeAI } from '@google/generative-ai';
import { GenerateReminderRequest, TranslateDiagnosisRequest } from '@tallerflow/shared';

if (!process.env.GEMINI_API_KEY) {
    throw new Error('La variable de entorno GEMINI_API_KEY no está definida.');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * Traduce un diagnóstico técnico a un lenguaje amigable para el cliente.
 * @param params - Los datos de la solicitud.
 * @returns El texto traducido.
 */
export async function translateDiagnosis(params: TranslateDiagnosisRequest): Promise<string> {
    console.log('Llamando a la API de Gemini para traducir el diagnóstico...');

    const vehicleContext = params.vehicleInfo ? ` para el vehículo ${params.vehicleInfo}` : '';

    const prompt = `
    Eres un asistente de un taller mecánico experto en comunicación con clientes.
    Tu tarea es traducir el siguiente diagnóstico técnico a un lenguaje simple, claro y amigable para un cliente sin conocimientos de mecánica.
    El tono debe ser profesional, tranquilizador y centrado en la importancia de la reparación para la seguridad y el buen funcionamiento del vehículo.
    No utilices jerga técnica. Explica el "porqué" de la recomendación.

    Diagnóstico técnico a traducir${vehicleContext}:
    "${params.diagnosis}"

    Traducción para el cliente:
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error('Error al llamar a la API de Gemini:', error);
        // Devolvemos un texto genérico en caso de error para no interrumpir el flujo
        return 'Se ha producido un error al procesar la explicación del diagnóstico. Por favor, contacta al personal del taller para más detalles.';
    }
}

/**
 * Genera un recordatorio de servicio personalizado.
 * @param params - Los datos de la solicitud.
 * @returns El texto del recordatorio.
 */
export async function generateReminder(params: GenerateReminderRequest): Promise<string> {
    console.log('Llamando a la API de Gemini para generar un recordatorio...');

    const prompt = `
    Eres el asistente de un taller mecánico.
    Genera un mensaje de WhatsApp corto, amigable y profesional para recordar a un cliente sobre un próximo servicio para su vehículo.

    Datos del cliente y vehículo:
    - Nombre: ${params.customerName}
    - Vehículo: ${params.vehicleModel}
    - Servicio a realizar: ${params.serviceType}

    Mensaje de recordatorio:
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error('Error al llamar a la API de Gemini:', error);
        return `Hola ${params.customerName}, te recordamos que tu ${params.vehicleModel} tiene un servicio de ${params.serviceType} pendiente. ¡Contáctanos para coordinar una cita!`;
    }
}