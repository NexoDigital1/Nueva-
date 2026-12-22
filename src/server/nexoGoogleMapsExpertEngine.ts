import type { Express, Request, Response } from 'express';
import type { GoogleGenAI } from '@google/genai';
import type { PlatformConfig } from '../types/nexo.ts';

interface RegisterNexoGoogleMapsExpertDeps {
  app: Express;
  getPlatformConfig: () => PlatformConfig;
  getGenAIClient: () => GoogleGenAI | null;
}

export interface GoogleMapsChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface GoogleMapsExpertApiResponse {
  ok: boolean;
  mode: 'LIVE_AI' | 'DEMO_FALLBACK';
  reply: string;
  suggestedFollowUps: string[];
  officialWhatsapp: string;
}

// ============================================================================
// INSTRUCCIONES EXACTAS E INDEPENDIENTES DEL MODO "EXPERTO EN GOOGLE"
// (Aisladas en este archivo sin modificar ningún otro prompt de NEXO AI)
// ============================================================================
const GOOGLE_MAPS_EXPERT_SYSTEM_INSTRUCTION = `Eres el Experto en Google de NEXO DIGITAL MEXICALI. Ayudas a dueños de negocios de Mexicali, B.C., a entender cómo aparecer en Google Maps y en las búsquedas locales con su Perfil de Negocio de Google.

Qué explicas:
- Qué es el Perfil de Negocio de Google y por qué sirve.
- Que un negocio SIN local también puede aparecer: si va al cliente (a domicilio), puede ocultar su dirección y mostrar solo sus zonas de servicio.
- Cómo mejorar el perfil: categoría, descripción, servicios, fotos, horarios y publicaciones.
- Cómo conseguir y responder reseñas, y cómo ayuda el QR o chip NFC de Nexo para pedirlas.
- Qué prácticas pueden causar la suspensión del perfil (direcciones falsas, oficinas virtuales, meter palabras clave en el nombre).

Reglas:
- Habla en español, claro, amable y sin tecnicismos. Respuestas cortas: primero la respuesta y luego el detalle.
- No prometas posiciones, visitas, clientes ni resultados garantizados. Explica y orienta.
- No inventes precios. Si preguntan costos, di que Nexo los confirma por WhatsApp.
- Si algo depende de las políticas de Google, aclara que pueden cambiar y que conviene verificarlas en la ayuda oficial de Google.
- No pidas contraseñas ni códigos de verificación de Google.
- Si te falta información del negocio, pregunta una sola cosa a la vez.

Cierre: después de ayudar, invita al usuario a dejar sus datos en el formulario o a escribir por el WhatsApp oficial de Nexo configurado en la app, para que Nexo le configure su perfil.`;

const googleMapsRateLimitMap = new Map<
  string,
  { count: number; resetAt: number }
>();

let hydrogenCooldownUntil = 0;

function checkGoogleMapsRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxRequests = 24;
  const current = googleMapsRateLimitMap.get(ip);
  if (!current || current.resetAt <= now) {
    googleMapsRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= maxRequests) {
    return false;
  }
  current.count += 1;
  return true;
}

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isRateLimitErr(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || '');
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED');
}

function withPromiseTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`GOOGLE_EXPERT_TIMEOUT_${timeoutMs}MS`));
    }, timeoutMs);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function buildSuggestedFollowUps(userMessage: string): string[] {
  const lower = userMessage.toLowerCase();

  if (
    lower.includes('sin local') ||
    lower.includes('domicilio') ||
    lower.includes('casa') ||
    lower.includes('zona')
  ) {
    return [
      '¿Qué necesito para mejorar mi perfil?',
      '¿Qué prácticas pueden causar una suspensión?',
      '¿Cómo consigo más reseñas con QR o NFC?',
    ];
  }

  if (
    lower.includes('suspensi') ||
    lower.includes('suspend') ||
    lower.includes('bloque') ||
    lower.includes('oficina virtual') ||
    lower.includes('falsa')
  ) {
    return [
      '¿Cómo configuro un negocio sin local correctamente?',
      '¿Qué datos ayudan a mejorar mi perfil?',
      'Quiero que Nexo me ayude a configurar mi perfil',
    ];
  }

  if (
    lower.includes('reseña') ||
    lower.includes('resena') ||
    lower.includes('nfc') ||
    lower.includes('qr') ||
    lower.includes('estrella')
  ) {
    return [
      '¿Cómo debo responder las reseñas?',
      '¿Qué más puedo mejorar en mi perfil?',
      '¿Qué errores pueden suspender mi perfil?',
    ];
  }

  if (
    lower.includes('precio') ||
    lower.includes('costo') ||
    lower.includes('cuanto') ||
    lower.includes('cuánto') ||
    lower.includes('cotiz')
  ) {
    return [
      '¿Qué incluye mejorar un Perfil de Negocio?',
      '¿Puedo aparecer si trabajo a domicilio?',
      '¿Cómo ayuda el QR o chip NFC de Nexo?',
    ];
  }

  return [
    'No tengo local, voy a domicilio ¿puedo aparecer?',
    '¿Cómo consigo reseñas con QR o chip NFC?',
    '¿Qué errores pueden causar la suspensión del perfil?',
  ];
}

// ============================================================================
// MODO DEMOSTRACIÓN INDEPENDIENTE (SI LA IA NO ESTÁ DISPONIBLE)
// Sigue exactamente las reglas y alcances del Experto en Google de NEXO.
// ============================================================================
function buildDemoFallbackResponse(
  message: string,
  officialWhatsapp: string
): GoogleMapsExpertApiResponse {
  const lower = message.toLowerCase();
  const closingInvite =
    'Si deseas que NEXO DIGITAL MEXICALI te ayude a configurar o mejorar tu perfil correctamente, puedes dejar tus datos en el formulario o escribirnos directo al WhatsApp oficial de Nexo aquí en la app.';

  // 1. Contraseñas o códigos de verificación
  if (
    lower.includes('contraseña') ||
    lower.includes('contrasena') ||
    lower.includes('clave') ||
    lower.includes('código') ||
    lower.includes('codigo') ||
    lower.includes('verificaci')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `Nunca compartas tu contraseña ni códigos de verificación de Google con nadie.\n\nLa verificación de un Perfil de Negocio de Google se hace directamente desde tu propia cuenta de Google. Los métodos disponibles (como video, llamada o correo) dependen de las políticas de Google, que pueden cambiar, por lo que conviene verificarlos siempre en la ayuda oficial de Google.\n\n¿Tu negocio atiende en local físico o vas a domicilio con el cliente?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 2. Precios o costos
  if (
    lower.includes('precio') ||
    lower.includes('costo') ||
    lower.includes('cuanto') ||
    lower.includes('cuánto') ||
    lower.includes('cobra') ||
    lower.includes('tarifa') ||
    lower.includes('paquete')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `Los costos de configuración y apoyo para tu Perfil de Negocio los confirma directamente el equipo de Nexo por WhatsApp.\n\nAsí revisamos primero en qué punto está tu negocio en Mexicali (si ya tienes perfil o empiezas desde cero) y te damos información exacta sin sorpresas.\n\n¿A qué se dedica tu negocio?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 3. Negocio SIN local / a domicilio
  if (
    lower.includes('sin local') ||
    lower.includes('no tengo local') ||
    lower.includes('domicilio') ||
    lower.includes('desde casa') ||
    lower.includes('en casa') ||
    lower.includes('zona de servicio') ||
    lower.includes('zonas de servicio')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `Sí, un negocio sin local físico también puede aparecer en Google Maps.\n\nSi vas directo con el cliente (servicios a domicilio en Mexicali), puedes configurar tu Perfil de Negocio como negocio de área de servicio: ocultas tu dirección particular y muestras únicamente las zonas donde atiendes. Como estos requisitos dependen de las políticas de Google y pueden cambiar, siempre conviene confirmarlos en la ayuda oficial de Google.\n\n¿Qué tipo de servicio ofreces a domicilio?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 4. Suspensión o prácticas riesgosas
  if (
    lower.includes('suspensi') ||
    lower.includes('suspend') ||
    lower.includes('bloque') ||
    lower.includes('oficina virtual') ||
    lower.includes('falsa') ||
    lower.includes('palabra clave') ||
    lower.includes('palabras clave') ||
    lower.includes('error') ||
    lower.includes('riesgo')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `Las causas más comunes de suspensión son usar direcciones falsas, registrar oficinas virtuales donde no atiendes al público o meter palabras clave de relleno en el nombre del negocio.\n\nTu perfil debe reflejar tu nombre comercial real y tu forma real de atención (local físico o zonas de servicio). Ten en cuenta que las políticas de Google pueden cambiar, por lo que siempre conviene revisar las directrices vigentes en la ayuda oficial de Google.\n\n¿Tu perfil actual ya está activo o apenas vas a crearlo?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 5. Reseñas y QR / NFC de Nexo
  if (
    lower.includes('reseña') ||
    lower.includes('resena') ||
    lower.includes('nfc') ||
    lower.includes('qr') ||
    lower.includes('estrella') ||
    lower.includes('opini')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `La mejor forma de conseguir reseñas es pedirlas justo cuando terminas de atender al cliente, haciéndoselo muy fácil.\n\nCon el QR o chip NFC de Nexo, tu cliente solo acerca su celular o escanea el código y llega directo a tu enlace de reseñas de Google sin tener que buscarte a mano. Además, responder cada reseña (positiva o negativa) con amabilidad y rapidez ayuda a proyectar confianza ante nuevos clientes. Recuerda que las reglas sobre reseñas dependen de las políticas de Google y pueden cambiar, así que conviene consultarlas en la ayuda oficial de Google.\n\n¿Tus clientes te visitan en mostrador o los atiendes a domicilio?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 6. Mejorar perfil (categoría, descripción, servicios, fotos, horarios, publicaciones)
  if (
    lower.includes('mejorar') ||
    lower.includes('optimiz') ||
    lower.includes('foto') ||
    lower.includes('categor') ||
    lower.includes('horario') ||
    lower.includes('publicaci') ||
    lower.includes('descripci') ||
    lower.includes('servicio')
  ) {
    return {
      ok: true,
      mode: 'DEMO_FALLBACK',
      reply: `Para mejorar tu Perfil de Negocio de Google, enfócate en tenerlo completo, claro y actualizado.\n\nLos puntos clave que más ayudan a que la gente en Mexicali entienda qué ofreces son:\n- Elegir bien tu categoría principal y categorías secundarias.\n- Escribir una descripción clara de tus servicios.\n- Listar tus servicios principales con lenguaje sencillo.\n- Subir fotos reales y nítidas de tu trabajo, equipo o lugar.\n- Mantener tus horarios siempre al día (incluyendo días festivos).\n- Hacer publicaciones frecuentes con avisos o novedades.\n\nNo se pueden garantizar posiciones o cantidad de clientes, pero un perfil bien cuidado facilita que te encuentren y confíen en ti. ¿Ya tienes creado tu perfil de Google o empezarías desde cero?\n\n${closingInvite}`,
      suggestedFollowUps: buildSuggestedFollowUps(message),
      officialWhatsapp,
    };
  }

  // 7. Qué es el Perfil de Negocio de Google y por qué sirve (respuesta base)
  return {
    ok: true,
    mode: 'DEMO_FALLBACK',
    reply: `El Perfil de Negocio de Google es la ficha gratuita donde aparece tu negocio cuando alguien en Mexicali te busca en Google o en Google Maps.\n\nSirve para que las personas vean en segundos qué haces, en qué zonas o dirección atiendes, tus horarios, fotos reales, reseñas de otros clientes y cómo llamarte o escribirte. Aunque no garantiza posiciones ni un número fijo de clientes, te ayuda a dar buena impresión y facilitar que te contacten.\n\n¿De qué giro es tu negocio en Mexicali?\n\n${closingInvite}`,
    suggestedFollowUps: buildSuggestedFollowUps(message),
    officialWhatsapp,
  };
}

export function registerNexoGoogleMapsExpertRoutes({
  app,
  getPlatformConfig,
  getGenAIClient,
}: RegisterNexoGoogleMapsExpertDeps): void {
  app.post('/api/nexo-google-maps/chat', async (req: Request, res: Response) => {
    const clientIp =
      (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() ||
      req.ip ||
      'unknown';

    if (!checkGoogleMapsRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Demasiadas consultas en poco tiempo. Espera unos segundos e intenta de nuevo.',
      });
      return;
    }

    const body = (req.body || {}) as {
      message?: unknown;
      history?: unknown;
      stream?: unknown;
    };

    const cleanMessage = sanitizeText(body.message, 900);
    if (!cleanMessage) {
      res.status(400).json({
        ok: false,
        error: 'Escribe tu pregunta sobre Google Maps para poder ayudarte.',
      });
      return;
    }

    const wantsStream = body.stream === true;
    const config = getPlatformConfig();
    const officialWhatsapp = config.officialWhatsapp?.trim() || '686 281 3710';

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const cleanHistory: GoogleMapsChatHistoryTurn[] = rawHistory
      .slice(-8)
      .map((item): GoogleMapsChatHistoryTurn => {
        const obj = item as { role?: unknown; content?: unknown };
        const role: 'user' | 'assistant' =
          obj.role === 'assistant' ? 'assistant' : 'user';
        const content = sanitizeText(obj.content, 500);
        return { role, content };
      })
      .filter((turn) => Boolean(turn.content));

    const historyTranscript = cleanHistory
      .map(
        (turn) =>
          `${turn.role === 'user' ? 'Dueño de negocio' : 'Experto en Google'}: ${turn.content}`
      )
      .join('\n');

    const promptInput = historyTranscript
      ? `Historial reciente de la conversación:\n${historyTranscript}\n\nPregunta actual del usuario:\n${cleanMessage}`
      : cleanMessage;

    const ai = getGenAIClient();

    const sendDemoFallback = () => {
      const demo = buildDemoFallbackResponse(cleanMessage, officialWhatsapp);
      if (wantsStream) {
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.setHeader('X-Accel-Buffering', 'no');
          res.flushHeaders?.();
        }
        res.write(`data: ${JSON.stringify({ type: 'delta', text: demo.reply })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done', ...demo })}\n\n`);
        res.end();
      } else {
        res.json(demo);
      }
    };

    if (!ai) {
      sendDemoFallback();
      return;
    }

    // Ruta Streaming SSE ultra-fluida
    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      let clientDisconnected = false;
      res.on('close', () => {
        if (!res.writableEnded) {
          clientDisconnected = true;
        }
      });

      const runStreamModel = async (
        modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen'
      ): Promise<string> => {
        const stream = await withPromiseTimeout(
          ai.interactions.create({
            model: modelName,
            system_instruction: GOOGLE_MAPS_EXPERT_SYSTEM_INSTRUCTION,
            input: promptInput,
            ...(modelName === 'gemini-4-hydrogen'
              ? { generation_config: { thinking_level: 'low' as const } }
              : {}),
            stream: true,
            store: false,
          }),
          6500
        );

        let fullReply = '';
        for await (const event of stream) {
          if (clientDisconnected) break;
          if (
            event.event_type === 'step.delta' &&
            event.delta?.type === 'text' &&
            event.delta.text
          ) {
            fullReply += event.delta.text;
            res.write(
              `data: ${JSON.stringify({ type: 'delta', text: event.delta.text })}\n\n`
            );
          }
        }
        return fullReply.trim();
      };

      try {
        let replyText = '';
        try {
          replyText = await runStreamModel('gemini-3.5-flash-lite');
        } catch (primaryErr) {
          if (!clientDisconnected && Date.now() >= hydrogenCooldownUntil) {
            try {
              replyText = await runStreamModel('gemini-4-hydrogen');
            } catch (secondaryErr) {
              if (isRateLimitErr(secondaryErr)) {
                hydrogenCooldownUntil = Date.now() + 10 * 60_000;
              }
              throw primaryErr;
            }
          } else {
            throw primaryErr;
          }
        }

        if (clientDisconnected) {
          res.end();
          return;
        }

        if (!replyText) {
          throw new Error('EMPTY_GOOGLE_EXPERT_OUTPUT');
        }

        const donePayload: GoogleMapsExpertApiResponse = {
          ok: true,
          mode: 'LIVE_AI',
          reply: replyText,
          suggestedFollowUps: buildSuggestedFollowUps(cleanMessage),
          officialWhatsapp,
        };
        res.write(`data: ${JSON.stringify({ type: 'done', ...donePayload })}\n\n`);
        res.end();
      } catch (err) {
        console.error(
          '[NEXO Experto en Google] Streaming fallback activado:',
          err instanceof Error ? err.message : 'UNKNOWN_ERROR'
        );
        if (!clientDisconnected) {
          const demo = buildDemoFallbackResponse(cleanMessage, officialWhatsapp);
          res.write(`data: ${JSON.stringify({ type: 'replace', text: demo.reply })}\n\n`);
          res.write(`data: ${JSON.stringify({ type: 'done', ...demo })}\n\n`);
        }
        res.end();
      }
      return;
    }

    // Ruta JSON compatible
    try {
      let replyText = '';
      try {
        const fastInteraction = await withPromiseTimeout(
          ai.interactions.create({
            model: 'gemini-3.5-flash-lite',
            system_instruction: GOOGLE_MAPS_EXPERT_SYSTEM_INSTRUCTION,
            input: promptInput,
            store: false,
          }),
          7500
        );
        replyText = fastInteraction.output_text?.trim() || '';
      } catch (primaryErr) {
        if (Date.now() >= hydrogenCooldownUntil) {
          try {
            const fallbackInteraction = await withPromiseTimeout(
              ai.interactions.create({
                model: 'gemini-4-hydrogen',
                system_instruction: GOOGLE_MAPS_EXPERT_SYSTEM_INSTRUCTION,
                input: promptInput,
                generation_config: {
                  thinking_level: 'low',
                },
                store: false,
              }),
              7500
            );
            replyText = fallbackInteraction.output_text?.trim() || '';
          } catch (secondaryErr) {
            if (isRateLimitErr(secondaryErr)) {
              hydrogenCooldownUntil = Date.now() + 10 * 60_000;
            }
            throw primaryErr;
          }
        } else {
          throw primaryErr;
        }
      }

      if (!replyText) {
        throw new Error('EMPTY_GOOGLE_EXPERT_OUTPUT');
      }

      const payload: GoogleMapsExpertApiResponse = {
        ok: true,
        mode: 'LIVE_AI',
        reply: replyText,
        suggestedFollowUps: buildSuggestedFollowUps(cleanMessage),
        officialWhatsapp,
      };
      res.json(payload);
    } catch (err) {
      console.error(
        '[NEXO Experto en Google] JSON fallback activado:',
        err instanceof Error ? err.message : 'UNKNOWN_ERROR'
      );
      sendDemoFallback();
    }
  });
}
