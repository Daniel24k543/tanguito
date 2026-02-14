import { User } from '../types';

export const securityService = {
  /**
   * Sistema de bloqueos: restricciones de características
   * basadas en verificación de DNI
   */

  canAccessSorteos(user: User | null): boolean {
    return user?.dniVerified || false;
  },

  canAccessReferralProgram(user: User | null): boolean {
    return user?.dniVerified || false;
  },

  canAccessMatches(user: User | null): boolean {
    // Matches disponible siempre, pero con limitaciones si no está verificado
    return user !== null;
  },

  canCreateGroup(user: User | null, currentGroupCount: number): boolean {
    if (!user) return false;
    // Máximo 3 grupos pero requiere verificación DNI para monetizar
    return currentGroupCount < 3;
  },

  canMonetizeGroup(user: User | null): boolean {
    return user?.dniVerified || false;
  },

  canUseReferralLink(user: User | null): boolean {
    return user?.dniVerified || false;
  },

  getCoinDeductionReason(user: User | null, feature: string): string | null {
    if (feature === 'sorteo' && !user?.dniVerified) {
      return 'Debes verificar tu identidad para participar en sorteos';
    }
    if (feature === 'referral' && !user?.dniVerified) {
      return 'Debes verificar tu identidad para usar el programa de referidos';
    }
    if (feature === 'monetize_group' && !user?.dniVerified) {
      return 'Debes verificar tu identidad para monetizar grupos';
    }
    return null;
  },

  // Validaciones de seguridad frente a fraudes
  validateTransactionAmount(amount: number): boolean {
    return amount > 0 && amount <= 1000; // Límite máximo por transacción
  },

  validateDNIFormat(dni: string): boolean {
    return dni.length >= 8 && dni.length <= 10;
  },

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Rate limiting para prevenir abuso
  checkRateLimit(userId: string, action: string, maxAttempts: number = 5): boolean {
    // Aquí se implementaría con Redis o similar
    // Por ahora es un mock
    return true;
  },

  // Detectar duplicados/fraude
  async checkForFraud(userId: string, email: string, dniNumber: string): Promise<boolean> {
    // Aquí se verificaría contra una base de datos de fraudes
    // Por ahora retorna false (sin fraude detectado)
    return false;
  },
};
