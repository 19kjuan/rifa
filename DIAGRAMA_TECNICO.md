# 🏗️ ARQUITECTURA TÉCNICA
## SISTEMA DE RIFAS ONLINE

---

## 📐 ARQUITECTURA DEL SISTEMA

```
┌─────────────────────────────────────────────────────────────┐
│                    CAPA DE PRESENTACIÓN                     │
│                       (Frontend SPA)                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │  Landing Page    │  │  Admin Panel     │                │
│  │  (Público)       │  │  (Privado)       │                │
│  ├──────────────────┤  ├──────────────────┤                │
│  │ • Eventos        │  │ • Dashboard      │                │
│  │ • Compra boletos │  │ • CRUD Eventos   │                │
│  │ • Consulta       │  │ • Gestión Pagos  │                │
│  │ • Referidos      │  │ • Reportes       │                │
│  │ • Ganadores      │  │ • Sorteos        │                │
│  └──────────────────┘  └──────────────────┘                │
│                                                               │
│           Vue.js / React + TailwindCSS                       │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTPS/REST API
┌─────────────────────────────────────────────────────────────┐
│                     CAPA DE LÓGICA                           │
│                    (Backend API REST)                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Auth      │  │   Events    │  │   Payments  │         │
│  │  Service    │  │   Service   │  │   Service   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Tickets   │  │   Users     │  │  Referrals  │         │
│  │   Service   │  │   Service   │  │   Service   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Lottery    │  │   Email     │  │  WhatsApp   │         │
│  │  Service    │  │   Service   │  │   Service   │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
│           Node.js + Express + JWT                            │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    CAPA DE DATOS                             │
│                  (Base de Datos)                             │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │  Users   │ │  Events  │ │ Tickets  │ │ Payments │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│                                                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│  │Referrals │ │ Winners  │ │  Logs    │ │ Settings │       │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘       │
│                                                               │
│              PostgreSQL / MySQL                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  SERVICIOS EXTERNOS                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │  Mercado Pago   │  │   WhatsApp      │                  │
│  │  PayU / Wompi   │  │  Business API   │                  │
│  │      PSE        │  │                 │                  │
│  └─────────────────┘  └─────────────────┘                  │
│                                                               │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │  SendGrid       │  │  Cloudinary     │                  │
│  │  Mailgun        │  │  AWS S3         │                  │
│  └─────────────────┘  └─────────────────┘                  │
│                                                               │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │ Google Analytics│  │   CloudFlare    │                  │
│  │ Facebook Pixel  │  │      CDN        │                  │
│  └─────────────────┘  └─────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗄️ MODELO DE BASE DE DATOS

### Tabla: users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    document_number VARCHAR(50),
    document_type VARCHAR(20),
    is_admin BOOLEAN DEFAULT false,
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);
```

### Tabla: events
```sql
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    prize_name VARCHAR(255) NOT NULL,
    prize_value DECIMAL(10,2) NOT NULL,
    prize_image_url TEXT,
    ticket_price DECIMAL(10,2) NOT NULL,
    total_tickets INTEGER NOT NULL,
    sold_tickets INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    lottery_type VARCHAR(50),
    lottery_date TIMESTAMP,
    winning_number VARCHAR(10),
    whatsapp_group_url TEXT,
    instagram_url TEXT,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id)
);
```

### Tabla: tickets
```sql
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id),
    user_id UUID REFERENCES users(id),
    ticket_number VARCHAR(10) NOT NULL,
    is_winner BOOLEAN DEFAULT false,
    prize_type VARCHAR(50),
    prize_value DECIMAL(10,2),
    purchased_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_id UUID REFERENCES payments(id),
    UNIQUE(event_id, ticket_number)
);
```

### Tabla: payments
```sql
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    event_id UUID REFERENCES events(id),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'COP',
    payment_method VARCHAR(50),
    payment_gateway VARCHAR(50),
    gateway_transaction_id VARCHAR(255),
    status VARCHAR(20) DEFAULT 'pending',
    tickets_quantity INTEGER,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);
```

### Tabla: referrals
```sql
CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_id UUID REFERENCES users(id),
    referred_id UUID REFERENCES users(id),
    event_id UUID REFERENCES events(id),
    payment_id UUID REFERENCES payments(id),
    points_earned INTEGER DEFAULT 0,
    commission_amount DECIMAL(10,2) DEFAULT 0,
    commission_paid BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(referred_id, event_id)
);
```

### Tabla: winners
```sql
CREATE TABLE winners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id),
    ticket_id UUID REFERENCES tickets(id),
    user_id UUID REFERENCES users(id),
    prize_type VARCHAR(50),
    prize_description VARCHAR(255),
    prize_value DECIMAL(10,2),
    claimed BOOLEAN DEFAULT false,
    claimed_at TIMESTAMP,
    announced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: notifications
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    channel VARCHAR(20) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    sent_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: audit_logs
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: settings
```sql
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID REFERENCES users(id)
);
```

---

## 🔄 FLUJOS DEL SISTEMA

### Flujo 1: Compra de Boletos

```
Usuario                     Frontend                Backend                  Pasarela
  |                            |                        |                         |
  |----[1] Selecciona paquete->|                        |                         |
  |                            |----[2] Valida stock--->|                         |
  |                            |<---[3] Stock OK--------|                         |
  |<---[4] Formulario de datos-|                        |                         |
  |----[5] Ingresa datos------>|                        |                         |
  |                            |----[6] Crea orden----->|                         |
  |                            |                        |----[7] Crea sesión----->|
  |<---[8] Redirect a pago-----|<---[9] URL de pago-----|<---[10] Session URL-----|
  |----[11] Completa pago-------------------------------->|                         |
  |                            |                        |<---[12] Webhook---------|
  |                            |                        |----[13] Asigna boletos->|
  |                            |                        |----[14] Envía email---->|
  |                            |                        |----[15] Envía WhatsApp->|
  |<---[16] Confirmación-------|<---[17] Success page---|                         |
```

### Flujo 2: Sistema de Sorteo

```
Admin Panel              Backend                Database              External
  |                         |                       |                      |
  |--[1] Ejecutar sorteo--->|                       |                      |
  |                         |--[2] Verifica 100%--->|                      |
  |                         |<--[3] Confirmación----|                      |
  |                         |--[4] Consulta lotería------------------->API Lotería
  |                         |<--[5] Número ganador-------------------------|
  |                         |--[6] Busca boleto---->|                      |
  |                         |<--[7] Boleto ganador--|                      |
  |                         |--[8] Marca ganador--->|                      |
  |                         |--[9] Registra winner->|                      |
  |                         |--[10] Notifica ganador------------------>Email/WhatsApp
  |                         |--[11] Publica resultado                      |
  |<--[12] Sorteo completo--|                       |                      |
```

### Flujo 3: Sistema de Referidos

```
Referidor              Frontend              Backend              Database
  |                       |                      |                     |
  |--[1] Solicita link--->|                      |                     |
  |                       |--[2] GET /referral-->|                     |
  |                       |                      |--[3] Genera hash--->|
  |                       |<--[4] Link único-----|                     |
  |--[5] Comparte link--->|                      |                     |
  |                       |                      |                     |
Referido                 |                      |                     |
  |--[6] Accede link----->|                      |                     |
  |                       |--[7] Registra ref.-->|                     |
  |--[8] Compra boletos-->|--[9] Procesa pago--->|                     |
  |                       |                      |--[10] Asigna pts--->|
  |                       |<--[11] Confirmación--|<--[12] Updated------|
  |<--[13] Confirmación---|                      |                     |
  |                       |                      |--[14] Notifica referidor
```

---

## 🔌 ENDPOINTS DE LA API

### Autenticación
```
POST   /api/auth/register          - Registrar usuario
POST   /api/auth/login             - Iniciar sesión
POST   /api/auth/logout            - Cerrar sesión
POST   /api/auth/refresh           - Refrescar token
POST   /api/auth/forgot-password   - Recuperar contraseña
POST   /api/auth/reset-password    - Resetear contraseña
```

### Eventos
```
GET    /api/events                 - Listar eventos activos
GET    /api/events/:id             - Obtener evento específico
POST   /api/events                 - Crear evento (admin)
PUT    /api/events/:id             - Actualizar evento (admin)
DELETE /api/events/:id             - Eliminar evento (admin)
GET    /api/events/:id/stats       - Estadísticas del evento
```

### Boletos
```
GET    /api/tickets/check          - Consultar boletos por email
POST   /api/tickets/purchase       - Comprar boletos
GET    /api/tickets/:id            - Obtener boleto específico
GET    /api/events/:id/tickets     - Listar boletos de evento (admin)
GET    /api/events/:id/available   - Obtener boletos disponibles
```

### Pagos
```
POST   /api/payments/create        - Crear sesión de pago
POST   /api/payments/webhook       - Webhook de pasarela
GET    /api/payments/:id           - Obtener pago específico
GET    /api/payments/user/:userId  - Listar pagos de usuario
GET    /api/payments/verify/:id    - Verificar estado de pago
POST   /api/payments/refund/:id    - Procesar reembolso (admin)
```

### Sorteos
```
POST   /api/lottery/execute/:eventId  - Ejecutar sorteo (admin)
GET    /api/lottery/:eventId/results  - Obtener resultados
POST   /api/lottery/validate          - Validar número ganador
GET    /api/lottery/winners           - Listar ganadores históricos
```

### Referidos
```
GET    /api/referrals/link         - Obtener link de referido
POST   /api/referrals/register     - Registrar referido
GET    /api/referrals/stats        - Estadísticas de referidos
GET    /api/referrals/earnings     - Ganancias por referidos
POST   /api/referrals/redeem       - Canjear puntos
```

### Usuarios (Admin)
```
GET    /api/users                  - Listar usuarios
GET    /api/users/:id              - Obtener usuario
PUT    /api/users/:id              - Actualizar usuario
DELETE /api/users/:id              - Eliminar usuario
GET    /api/users/:id/purchases    - Historial de compras
GET    /api/users/:id/tickets      - Boletos del usuario
```

### Reportes (Admin)
```
GET    /api/reports/sales          - Reporte de ventas
GET    /api/reports/revenue        - Reporte de ingresos
GET    /api/reports/users          - Reporte de usuarios
GET    /api/reports/referrals      - Reporte de referidos
GET    /api/reports/export/csv     - Exportar CSV
GET    /api/reports/export/pdf     - Exportar PDF
```

### Configuración (Admin)
```
GET    /api/settings               - Obtener configuración
PUT    /api/settings               - Actualizar configuración
POST   /api/settings/logo          - Subir logo
POST   /api/settings/colors        - Configurar colores
```

---

## 🔐 SEGURIDAD

### Autenticación JWT
```javascript
// Estructura del Token
{
  "header": {
    "alg": "HS256",
    "typ": "JWT"
  },
  "payload": {
    "userId": "uuid",
    "email": "user@example.com",
    "role": "user|admin",
    "iat": 1234567890,
    "exp": 1234571490
  }
}

// Middleware de Autenticación
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

### Encriptación de Datos Sensibles
```javascript
// Bcrypt para contraseñas
const hashedPassword = await bcrypt.hash(password, 10);
const isValid = await bcrypt.compare(password, hashedPassword);

// Crypto para datos sensibles
const algorithm = 'aes-256-cbc';
const key = crypto.scryptSync(process.env.ENCRYPTION_KEY, 'salt', 32);
const iv = crypto.randomBytes(16);

const encrypt = (text) => {
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return { iv: iv.toString('hex'), encryptedData: encrypted };
};
```

### Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por ventana
  message: 'Too many requests, please try again later.'
});

app.use('/api/', limiter);
```

### CORS Configuration
```javascript
const cors = require('cors');

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 📊 MONITOREO Y LOGGING

### Sistema de Logs
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Ejemplo de uso
logger.info('Payment processed', {
  userId: user.id,
  amount: payment.amount,
  method: payment.method
});
```

### Health Check Endpoint
```javascript
app.get('/api/health', async (req, res) => {
  const checks = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now(),
    database: await checkDatabase(),
    redis: await checkRedis(),
    externalApis: await checkExternalApis()
  };
  
  const status = Object.values(checks).every(c => c !== false) ? 200 : 503;
  res.status(status).json(checks);
});
```

---

## 🚀 DESPLIEGUE

### Infraestructura AWS
```
┌─────────────────────────────────────────────────────┐
│                   Route 53 (DNS)                    │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│              CloudFront (CDN + SSL)                 │
└─────────────────────────────────────────────────────┘
                        ↓
        ┌───────────────────────────────┐
        │                               │
        ↓                               ↓
┌──────────────┐              ┌──────────────────┐
│   S3 Bucket  │              │  Load Balancer   │
│  (Frontend)  │              │      (ALB)       │
└──────────────┘              └──────────────────┘
                                       ↓
                        ┌──────────────────────────┐
                        │                          │
                        ↓                          ↓
                ┌──────────────┐          ┌──────────────┐
                │   EC2/ECS    │          │   EC2/ECS    │
                │  (Backend 1) │          │  (Backend 2) │
                └──────────────┘          └──────────────┘
                        │                          │
                        └──────────────┬───────────┘
                                       ↓
                        ┌──────────────────────────┐
                        │      RDS PostgreSQL      │
                        │    (Multi-AZ, Replica)   │
                        └──────────────────────────┘
                                       ↓
                        ┌──────────────────────────┐
                        │    ElastiCache Redis     │
                        │      (Sessions)          │
                        └──────────────────────────┘
```

### Docker Compose (Desarrollo)
```yaml
version: '3.8'

services:
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_URL=http://localhost:4000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules

  backend:
    build: ./backend
    ports:
      - "4000:4000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/raffle_db
      - JWT_SECRET=your_secret_key
      - MERCADOPAGO_TOKEN=your_token
    volumes:
      - ./backend:/app
      - /app/node_modules
    depends_on:
      - db
      - redis

  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=raffle_db
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
  redis_data:
```

---

## 📦 VARIABLES DE ENTORNO

### Backend (.env)
```bash
# Server
NODE_ENV=production
PORT=4000
API_URL=https://api.tudominio.com

# Database
DATABASE_URL=postgresql://user:password@host:5432/db_name
DB_SSL=true

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRATION=7d

# Payment Gateways
MERCADOPAGO_PUBLIC_KEY=your_public_key
MERCADOPAGO_ACCESS_TOKEN=your_access_token
PAYU_MERCHANT_ID=your_merchant_id
PAYU_API_KEY=your_api_key
WOMPI_PUBLIC_KEY=your_public_key
WOMPI_PRIVATE_KEY=your_private_key

# Email
SENDGRID_API_KEY=your_api_key
EMAIL_FROM=noreply@tudominio.com

# WhatsApp
WHATSAPP_API_URL=https://api.whatsapp.com
WHATSAPP_TOKEN=your_token
WHATSAPP_PHONE_ID=your_phone_id

# AWS
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket_name
AWS_REGION=us-east-1

# Redis
REDIS_URL=redis://localhost:6379

# Frontend URL (CORS)
FRONTEND_URL=https://tudominio.com

# Lottery API
LOTTERY_API_URL=https://api.loteria.com
LOTTERY_API_KEY=your_api_key
```

### Frontend (.env)
```bash
VITE_API_URL=https://api.tudominio.com
VITE_MERCADOPAGO_PUBLIC_KEY=your_public_key
VITE_GOOGLE_ANALYTICS_ID=UA-XXXXXXXXX-X
VITE_FACEBOOK_PIXEL_ID=XXXXXXXXXXXXXXXXX
VITE_SITE_URL=https://tudominio.com
```

---

## 🧪 TESTING

### Estructura de Tests
```
tests/
├── unit/
│   ├── services/
│   │   ├── auth.test.js
│   │   ├── events.test.js
│   │   ├── payments.test.js
│   │   └── lottery.test.js
│   └── utils/
│       ├── encryption.test.js
│       └── validation.test.js
├── integration/
│   ├── api/
│   │   ├── auth.test.js
│   │   ├── events.test.js
│   │   └── payments.test.js
│   └── database/
│       └── queries.test.js
└── e2e/
    ├── purchase-flow.test.js
    ├── admin-panel.test.js
    └── lottery.test.js
```

### Ejemplo de Test
```javascript
// tests/unit/services/lottery.test.js
describe('Lottery Service', () => {
  describe('executeDrawing', () => {
    it('should select a winner correctly', async () => {
      const event = await createTestEvent();
      const tickets = await createTestTickets(event.id, 100);
      
      const winner = await lotteryService.executeDrawing(event.id);
      
      expect(winner).toBeDefined();
      expect(winner.eventId).toBe(event.id);
      expect(tickets.map(t => t.id)).toContain(winner.ticketId);
    });
    
    it('should not allow drawing if tickets not 100% sold', async () => {
      const event = await createTestEvent({ totalTickets: 100 });
      await createTestTickets(event.id, 50);
      
      await expect(
        lotteryService.executeDrawing(event.id)
      ).rejects.toThrow('Event not fully sold');
    });
  });
});
```

---

**FIN DEL DOCUMENTO TÉCNICO**
