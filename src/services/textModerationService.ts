/**
 * 🤖 SERVICIO DE MODERACIÓN DE LENGUAJE CON IA
 * ==============================================
 * Moderación automática usando Google Perspective API + fallback local
 * 
 * Detecta:
 * - Lenguaje sexual
 * - Insultos y bullying
 * - Spam
 * - Discriminación
 * - Contenido violento
 */

import { ref, update, push, getDatabase } from 'firebase/database';
import axios, { AxiosError } from 'axios';

/**
 * Interfase de resultado de moderación
 */
export interface ModerationResult {
  isClean: boolean;
  severity: 'safe' | 'low' | 'medium' | 'high' | 'critical';
  flaggedWords: string[];
  confidence: number; // 0-100
  reason?: string;
  action: 'approve' | 'flag' | 'delete' | 'warn';
}

/**
 * BLACKLIST LOCAL (fallback si API no funciona)
 */
const BANNED_WORDS_HARD = [
  // Palabras más fuertes - BAN INMEDIATO
  'hijo de puta',
  'hija de puta',
  'boludo',
  'boludez',
  'pelotudo',
  'quilombo',
  'puto',
  'puta',
  'culo',
  'chota',
  'pendejo',
  'chamaco',
  'huevón',
  'weón',
  'cojudo',
  'maricón',
  'mogol',
  'tonto',
  'tarado',
  'retrasado',
  'autista', // ofensivo
  'síndrome down', // ofensivo
  'gordo asqueroso',
  'flaco de mierda',
  'vieja',
  'vejestorio',
];

const BANNED_WORDS_MEDIUM = [
  // Palabras medianas - ADVERTENCIA
  'boludo',
  'jodido',
  'mal parido',
  'culo',
  'mierda',
  'carajo',
  'dios mío',
  'maldito',
  'demonio',
];

const BANNED_WORDS_LIGHT = [
  // Palabras leves - FLAG
  'mierda',
  'carajo',
  'joder',
];

const SPAM_PATTERNS = [
  /💰💰💰/g,
  /🔞🔞/g,
  /xxx/i,
  /(http|https):\/\/[^\s]+/g,
  /www\.[^\s]+/g,
  /contact.*whatsapp/i,
  /tengo 18/i,
  /suscribete/i,
  /linktr\.ee/gi,
];

const SEXUAL_WORDS = [
  'porno',
  'sexo',
  'xxx',
  'anal',
  'blow job',
  'bitch',
  'slut',
  'whore',
  'escort',
  'putita',
  'culiada',
];

export class TextModerationService {
  private apiKey: string;
  private googleApiUrl = 'https://commentanalyzer.googleapis.com/v1alpha1/comments:analyzeComment';

  constructor() {
    this.apiKey = process.env.GOOGLE_PERSPECTIVE_API_KEY || '';
  }

  /**
   * 🔍 MODERAR TEXTO - Intenta Google API, fallback local
   */
  async moderateText(
    text: string,
    userId: string,
    messageId?: string
  ): Promise<ModerationResult> {
    try {
      // Primero intenta API de Google
      if (this.apiKey) {
        const result = await this.checkWithGoogleAPI(text);
        if (result) {
          await this.logModeration(userId, messageId || '', text, result);
          return result;
        }
      }

      // Fallback: Moderación local
      const localResult = this.checkWithLocalBlacklist(text);
      await this.logModeration(userId, messageId || '', text, localResult);
      return localResult;
    } catch (error) {
      console.error('Error moderating text:', error);
      // En caso de error, permite pasar pero registra
      return {
        isClean: true,
        severity: 'safe',
        flaggedWords: [],
        confidence: 0,
        action: 'approve',
        reason: 'Error en moderación, permitido'
      };
    }
  }

  /**
   * 🌐 Usar Google Perspective API (mejor IA)
   */
  private async checkWithGoogleAPI(text: string): Promise<ModerationResult | null> {
    try {
      if (!this.apiKey || text.length === 0) return null;

      const response = await axios.post(`${this.googleApiUrl}?key=${this.apiKey}`, {
        comment: { text },
        requestedAttributes: {
          TOXICITY: {},
          SEVERE_TOXICITY: {},
          IDENTITY_ATTACK: {},
          INSULT: {},
          PROFANITY: {},
          THREAT: {},
          SEXUALLY_EXPLICIT: {},
          SPAM: {}
        },
        languages: ['es']
      });

      const attributes = response.data.attributeScores || {};

      // Obtener puntuaciones
      const toxicity = attributes.TOXICITY?.summaryScore?.value || 0;
      const severeViolence = attributes.SEVERE_TOXICITY?.summaryScore?.value || 0;
      const sexually = attributes.SEXUALLY_EXPLICIT?.summaryScore?.value || 0;
      const spam = attributes.SPAM?.summaryScore?.value || 0;
      const threat = attributes.THREAT?.summaryScore?.value || 0;

      // Determinar severidad
      let severity: 'safe' | 'low' | 'medium' | 'high' | 'critical' = 'safe';
      let action: 'approve' | 'flag' | 'delete' | 'warn' = 'approve';
      let reason = '';

      if (severeViolence > 0.8) {
        severity = 'critical';
        action = 'delete';
        reason = 'Contenido altamente tóxico detectado';
      } else if (sexually > 0.75) {
        severity = 'critical';
        action = 'delete';
        reason = 'Contenido sexual explícito';
      } else if (toxicity > 0.85) {
        severity = 'high';
        action = 'delete';
        reason = 'Lenguaje extremadamente ofensivo';
      } else if (spam > 0.8) {
        severity = 'high';
        action = 'flag';
        reason = 'Posible spam detectado';
      } else if (toxicity > 0.65 || threat > 0.65) {
        severity = 'medium';
        action = 'warn';
        reason = 'Lenguaje ofensivo detectado';
      } else if (toxicity > 0.45) {
        severity = 'low';
        action = 'flag';
        reason = 'Lenguaje potencialmente inapropiado';
      }

      // Buscar palabras prohibidas específicas
      const flaggedWords = this.extractBannedWords(text);

      return {
        isClean: severity === 'safe',
        severity,
        flaggedWords,
        confidence: Math.max(toxicity, severeViolence, sexually, spam, threat) * 100,
        reason,
        action
      };
    } catch (error) {
      console.warn('Google Perspective API error, using local moderation:', error);
      return null;
    }
  }

  /**
   * 🖥️ Moderación LOCAL (fallback, sin API)
   */
  private checkWithLocalBlacklist(text: string): ModerationResult {
    const textLower = text.toLowerCase();
    const flaggedWords: string[] = [];
    let severity: 'safe' | 'low' | 'medium' | 'high' | 'critical' = 'safe';
    let action: 'approve' | 'flag' | 'delete' | 'warn' = 'approve';
    let confidence = 0;
    let reason = '';

    // Chequear palabras duras
    for (const word of BANNED_WORDS_HARD) {
      if (textLower.includes(word)) {
        flaggedWords.push(word);
        severity = 'high';
        action = 'delete';
        confidence = 90;
        reason = 'Palabra prohibida detectada';
      }
    }

    // Chequear palabras medianas
    if (severity === 'safe') {
      for (const word of BANNED_WORDS_MEDIUM) {
        if (textLower.includes(word)) {
          flaggedWords.push(word);
          severity = 'medium';
          action = 'warn';
          confidence = 75;
          reason = 'Lenguaje ofensivo detectado';
        }
      }
    }

    // Chequear palabras sexuales
    if (severity === 'safe') {
      for (const word of SEXUAL_WORDS) {
        if (textLower.includes(word)) {
          flaggedWords.push(word);
          severity = 'high';
          action = 'delete';
          confidence = 85;
          reason = 'Contenido sexual detectado';
        }
      }
    }

    // Chequear spam
    if (severity === 'safe') {
      for (const pattern of SPAM_PATTERNS) {
        if (pattern.test(text)) {
          severity = 'medium';
          action = 'flag';
          confidence = 80;
          reason = 'Posible spam detectado';
          break;
        }
      }
    }

    // Emojis sospechosos frecuentes
    const suspiciousEmojis = text.match(/💰|🔞|🍆|🍒|💦/g) || [];
    if (suspiciousEmojis.length > 2) {
      if (severity === 'safe') {
        severity = 'low';
        action = 'flag';
        confidence = 60;
        reason = 'Emojis sospechosos detectados';
      }
    }

    return {
      isClean: severity === 'safe',
      severity,
      flaggedWords,
      confidence,
      reason,
      action
    };
  }

  /**
   * 🔎 Extraer palabras prohibidas del texto
   */
  private extractBannedWords(text: string): string[] {
    const flagged: Set<string> = new Set();
    const textLower = text.toLowerCase();

    const allWords = [
      ...BANNED_WORDS_HARD,
      ...BANNED_WORDS_MEDIUM,
      ...BANNED_WORDS_LIGHT,
      ...SEXUAL_WORDS
    ];

    for (const word of allWords) {
      if (textLower.includes(word)) {
        flagged.add(word);
      }
    }

    return Array.from(flagged);
  }

  /**
   * 📝 Registrar acción de moderación
   */
  private async logModeration(
    userId: string,
    messageId: string,
    originalText: string,
    result: ModerationResult
  ) {
    try {
      const db = getDatabase();
      const logsRef = ref(db, 'moderationLogs');
      const newLogRef = push(logsRef);

      await update(newLogRef, {
        userId,
        messageId,
        originalText,
        flaggedWords: result.flaggedWords,
        severity: result.severity,
        action: result.action,
        timestamp: Date.now(),
        reason: result.reason
      });
    } catch (error) {
      console.error('Error logging moderation:', error);
    }
  }

  /**
   * 🚫 Bloquear usuario por moderation strikes
   */
  async handleModeratorStrike(
    userId: string,
    strikes: number = 1
  ): Promise<{ blocked: boolean; reason: string }> {
    try {
      const db = getDatabase();

      // Si 3+ strikes, bloquear
      if (strikes >= 3) {
        await update(ref(db, `blockedUsers/${userId}`), {
          blockedUserId: userId,
          reason: `Violaciones repetidas de términos (${strikes} strikes)`,
          blockType: 'temporary',
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 horas
          blockedAt: Date.now()
        });

        // Notificar al admin
        await update(ref(db, `users/${userId}`), {
          lastWarning: Date.now(),
          warningCount: strikes
        });

        return {
          blocked: true,
          reason: `Bloqueado por ${strikes} violaciones. Apelación en 24h`
        };
      }

      return {
        blocked: false,
        reason: `Advertencia ${strikes}/3`
      };
    } catch (error) {
      console.error('Error handling moderation strike:', error);
      return {
        blocked: false,
        reason: 'Error al procesar'
      };
    }
  }

  /**
   * 📊 Obtener estadísticas de moderación
   */
  async getModerationStats(userId: string) {
    try {
      const db = getDatabase();
      // Implementar si es necesario
      return {
        strikes: 0,
        totalViolations: 0,
        lastViolation: null
      };
    } catch (error) {
      console.error('Error getting moderation stats:', error);
      return null;
    }
  }
}

// Exportar instancia singleton
export const textModeration = new TextModerationService();

/**
 * EXPORTAR PARA USO EN CHATSERVICE
 * 
 * En chatService.ts, uso:
 * 
 * import { textModeration } from './textModerationService';
 * 
 * const modResult = await textModeration.moderateText(
 *   messageText,
 *   userId,
 *   messageId
 * );
 * 
 * if (!modResult.isClean) {
 *   if (modResult.action === 'delete') {
 *     // Eliminar mensaje
 *   } else if (modResult.action === 'warn') {
 *     // Advertir usuario
 *   } else if (modResult.action === 'flag') {
 *     // Flag para que admin revise
 *   }
 * }
 */
