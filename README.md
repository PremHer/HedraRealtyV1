# Hedra Realty - Sistema de Control Interno para Inmobiliarias

Sistema robusto de gestión inmobiliaria enfocado en el mercado peruano, especializado en venta de lotes y desarrollo de proyectos de lotización.

## 🚀 Stack Tecnológico

### Backend
- **Node.js** + **NestJS** + **TypeScript**
- **PostgreSQL** + **PostGIS** (datos geoespaciales)
- **Prisma ORM**
- **JWT** (autenticación)

### Frontend
- **React 18** + **TypeScript**
- **Tailwind CSS**
- **React Router**
- **React Query**

## 📋 Características Principales

### Gestión de Proyectos
- Empresas con socios e inversores
- Proyectos de lotización con planos georreferenciados
- Control de avance de obras
- Gestión de servicios y beneficios

### Ventas
- Ventas al contado y financiadas
- Múltiples esquemas de pago (mensual, bimestral, trimestral, etc.)
- Cuotas personalizadas
- Generador de contratos
- Transferencia de titularidad
- Reversión de ventas

### Cobranza
- Control de cuentas por cobrar
- Alertas de morosidad
- Intereses por mora
- Reprogramación de pagos
- Generador de recibos

### Comisiones
- Promotores independientes
- Vendedores en planilla
- Rankings de ventas

### Flujo de Caja
- Plan de cuentas jerárquico
- Flujo por proyecto y consolidado
- Caja chica
- Préstamos entre proyectos

### CRM
- Base de datos de clientes
- Canales de captación
- Historial de compras

### Reportes
- Dashboard ejecutivo
- Reportes en tablas y gráficos
- Exportación Excel/PDF

## 🏗️ Estructura del Proyecto

```
hedra-realty/
├── backend/          # API NestJS
├── frontend/         # React App
├── docs/            # Documentación
└── package.json     # Workspace root
```

## 🔧 Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Iniciar base de datos (Docker)
docker-compose up -d

# Ejecutar migraciones
npm run migrate --workspace=backend

# Iniciar desarrollo
npm run dev
```

## 📦 Scripts Disponibles

- `npm run dev` - Inicia backend y frontend en modo desarrollo
- `npm run build` - Construye ambos proyectos
- `npm run test` - Ejecuta tests

## 🌎 Localización

Sistema optimizado para Perú:
- Idioma: Español (PE)
- Moneda: PEN (Soles) y USD (Dólares)
- Integraciones: Niubiz, Yape, Plin (próximamente)

## 📄 Licencia

UNLICENSED - Uso privado
