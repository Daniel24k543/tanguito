import { database } from '../config/firebase';
import { ref, get, set } from 'firebase/database';

export interface LegalDocument {
  id: string;
  title: string;
  version: string;
  lastUpdated: number;
  content: string;
  language: string;
}

// Documentos por defecto (Generic LATAM)
const DEFAULT_TERMS: LegalDocument = {
  id: 'terms',
  title: 'Términos y Condiciones',
  version: '1.0',
  lastUpdated: Date.now(),
  language: 'es',
  content: `
# TÉRMINOS Y CONDICIONES - TANGUITO

## 1. ACEPTACIÓN DE TÉRMINOS
Al descargar y utilizar la aplicación Tanguito ("App"), aceptas estos Términos y Condiciones. Si no estás de acuerdo, no uses la App.

## 2. DESCRIPCIÓN DEL SERVICIO
Tanguito es una plataforma de citas social que permite a usuarios "matchar" con otros, participar en sorteos diarios, y conectarse en comunidades.

## 3. REQUISITOS DE USUARIO
- Debes tener al menos 18 años
- Debes proporcionar información válida
- No puedes tener múltiples cuentas
- Debes respetar a otros usuarios

## 4. RESPONSABILIDADES DEL USUARIO
- Eres responsable de mantener la confidencialidad de tu contraseña
- No transfieras tu cuenta a terceros
- No uses la App para:
  - Acoso o intimidación
  - Mensajes de odio
  - Spam o estafas
  - Contenido explícito no consentido

## 5. PROPIEDAD INTELECTUAL
Todo contenido de Tanguito (logos, textos, gráficos) está protegido por copyright.

## 6. LIMITACIÓN DE RESPONSABILIDAD
Tanguito no es responsable por pérdidas, daños o mal uso por parte de terceros.

## 7. MODIFICACIÓN DE SERVICIOS
Podemos modificar o discontinuar partes de la App sin previo aviso.

## 8. TERMINACIÓN DE CUENTA
Podemos suspender o eliminar tu cuenta por:
- Violación de estos términos
- Actividad fraudulenta
- Inactividad prolongada

## 9. DISPUTAS
Cualquier disputa se resolverá bajo las leyes de jurisdicción aplicable.

## 10. CAMBIOS A LOS TÉRMINOS
Podemos actualizar estos términos. Continuando con el uso, aceptas los cambios.

**Última actualización: ${new Date().toLocaleDateString('es-AR')}**
  `
};

const DEFAULT_PRIVACY: LegalDocument = {
  id: 'privacy',
  title: 'Política de Privacidad',
  version: '1.0',
  lastUpdated: Date.now(),
  language: 'es',
  content: `
# POLÍTICA DE PRIVACIDAD - TANGUITO

## 1. INFORMACIÓN QUE RECOPILAMOS

### Información Directa:
- Nombre, edad, email
- Ubicación (si permites)
- Fotos de perfil
- Biografía
- Número de DNI (verificación)
- Historial de mensajes
- Preferencias de privacidad

### Información Automática:
- Tipo de dispositivo y SO
- IP address
- Cookies y datos de sesión
- Analítica de uso

## 2. CÓMO USAMOS TUS DATOS

- Personalizar tu experiencia
- Mejorar nuestros servicios
- Enviar notificaciones
- Prevenir fraude
- Conformidad legal
- Investigar infracciones

## 3. QUIÉN TIENE ACCESO A TUS DATOS

- Soporte de Tanguito (personal autorizado)
- Procesadores de pago (Mercado Pago)
- Servidores en la nube (Firebase)
- No vendemos datos a terceros

## 4. DERECHOS DEL USUARIO

Tienes derecho a:
- Acceder a tus datos
- Corregir información inexacta
- Solicitar eliminación de datos
- Exportar tus datos
- Revocar permisos

## 5. RETENCIÓN DE DATOS

- Datos activos: Mientras tu cuenta esté activa
- Datos después de eliminar: 30 días (recuperación)
- Logs: 90 días
- Datos legales: Según lo requiera ley

## 6. SEGURIDAD

Usamos:
- Encriptación SSL/TLS
- Autenticación Firebase
- Verificación de DNI
- Rate limiting
- Monitoreo de fraude

## 7. COOKIES

La App usa cookies para:
- Mantener sesión
- Recordar configuración
- Analítica anónima

## 8. CAMBIOS A ESTA POLÍTICA

Notificaremos cambios importantes por email.

## 9. CONTACTO

Email legal: contacto@tanguito.app

**Última actualización: ${new Date().toLocaleDateString('es-AR')}**
  `
};

// Obtener documento legal
export async function getLegalDocument(docId: 'terms' | 'privacy'): Promise<LegalDocument> {
  try {
    const docRef = ref(database, `legal/${docId}`);
    const snapshot = await get(docRef);
    
    if (snapshot.exists()) {
      return snapshot.val();
    }
    
    // Si no existe, crear con default
    const defaultDoc = docId === 'terms' ? DEFAULT_TERMS : DEFAULT_PRIVACY;
    await set(docRef, defaultDoc);
    return defaultDoc;
  } catch (error) {
    console.error(`❌ Error getting ${docId}:`, error);
    return docId === 'terms' ? DEFAULT_TERMS : DEFAULT_PRIVACY;
  }
}

// Admin: Actualizar documento
export async function updateLegalDocument(
  docId: 'terms' | 'privacy',
  doc: LegalDocument
): Promise<void> {
  try {
    doc.lastUpdated = Date.now();
    await set(ref(database, `legal/${docId}`), doc);
  } catch (error) {
    console.error(`❌ Error updating ${docId}:`, error);
    throw error;
  }
}

// Obtener ambos documentos
export async function getAllLegalDocuments(): Promise<{
  terms: LegalDocument;
  privacy: LegalDocument;
}> {
  const terms = await getLegalDocument('terms');
  const privacy = await getLegalDocument('privacy');
  
  return { terms, privacy };
}

// Admin: Crear nueva versión
export async function createDocumentVersion(
  docId: 'terms' | 'privacy',
  newContent: string,
  versionNumber: string
): Promise<LegalDocument> {
  try {
    const doc: LegalDocument = {
      id: docId,
      title: docId === 'terms' ? 'Términos y Condiciones' : 'Política de Privacidad',
      version: versionNumber,
      lastUpdated: Date.now(),
      content: newContent,
      language: 'es'
    };
    
    await set(ref(database, `legal/${docId}`), doc);
    return doc;
  } catch (error) {
    console.error(`❌ Error creating document version:`, error);
    throw error;
  }
}

// User: Registrar aceptación de términos
export async function acceptTerms(userId: string): Promise<void> {
  try {
    await set(ref(database, `users/${userId}/acceptedTerms`), {
      termsAccepted: true,
      acceptedAt: Date.now(),
      termsVersion: DEFAULT_TERMS.version,
      privacyVersion: DEFAULT_PRIVACY.version
    });
  } catch (error) {
    console.error('❌ Error accepting terms:', error);
    throw error;
  }
}

// Verificar si usuario aceptó términos
export async function hasAcceptedTerms(userId: string): Promise<boolean> {
  try {
    const snapshot = await get(ref(database, `users/${userId}/acceptedTerms`));
    return snapshot.exists() && snapshot.val().termsAccepted;
  } catch (error) {
    return false;
  }
}
