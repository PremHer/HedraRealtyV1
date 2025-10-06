# Plan de Actualización del Módulo de Ventas

## Estado Actual
✅ Schema de Prisma actualizado con todos los campos nuevos
✅ Migración creada: `20251006233057_update_venta_with_complete_fields`

## Cambios Pendientes

### 1. Backend - DTOs

#### `create-venta.dto.ts` - NECESITA ACTUALIZACIÓN COMPLETA
Agregar los siguientes DTOs y campos:

```typescript
// Nuevos DTOs auxiliares
class ClienteAdicionalDto {
  clienteId: string;
}

class ComisionDto {
  promotorId: string;
  monto: number;
}

class CuotaPersonalizadaDto {
  numeroCuota: number;
  monto: number;
  fechaVencimiento: string;
}

class BaucherDto {
  url: string;
  tipo: string; // 'inicial' | 'cuota'
}

// Actualizar CreateVentaDto con:
- precioLote: number (precio original del lote - se obtiene automáticamente)
- descuento: number (descuento aplicado)
- precioVenta: number (precio final = precioLote - descuento)
- clientesAdicionales: ClienteAdicionalDto[] (opcional)
- cuotasFijas: boolean (true = cuotas iguales, false = personalizadas)
- cuotasPersonalizadas: CuotaPersonalizadaDto[] (si cuotasFijas = false)
- comisiones: ComisionDto[] (opcional)
- bauchers: BaucherDto[] (opcional)
- observaciones: string (opcional)
```

### 2. Backend - Service

#### `ventas.service.ts` - Actualizar método `create()`

**Cambios requeridos:**

1. **Obtener precio del lote automáticamente:**
```typescript
const lote = await this.prisma.lote.findUnique({
  where: { id: createVentaDto.loteId },
});
const precioLote = lote.precio;
const precioVenta = precioLote - (createVentaDto.descuento || 0);
```

2. **Crear clientes adicionales:**
```typescript
if (createVentaDto.clientesAdicionales) {
  await this.prisma.ventaCliente.createMany({
    data: createVentaDto.clientesAdicionales.map(c => ({
      ventaId: venta.id,
      clienteId: c.clienteId,
      esPrincipal: false,
    })),
  });
}
```

3. **Crear comisiones:**
```typescript
if (createVentaDto.comisiones) {
  await this.prisma.comision.createMany({
    data: createVentaDto.comisiones.map(c => ({
      ventaId: venta.id,
      promotorId: c.promotorId,
      monto: c.monto,
    })),
  });
}
```

4. **Guardar bauchers:**
```typescript
if (createVentaDto.bauchers) {
  await this.prisma.baucher.createMany({
    data: createVentaDto.bauchers.map(b => ({
      ventaId: venta.id,
      url: b.url,
      tipo: b.tipo,
    })),
  });
}
```

5. **Generar cuotas personalizadas (si aplica):**
```typescript
if (createVentaDto.tipo === 'FINANCIADO' && !createVentaDto.cuotasFijas) {
  // Usar cuotasPersonalizadas en lugar de generar automáticamente
  if (createVentaDto.cuotasPersonalizadas) {
    await this.prisma.cuota.createMany({
      data: createVentaDto.cuotasPersonalizadas.map(c => ({
        ventaId: venta.id,
        numeroCuota: c.numeroCuota,
        monto: c.monto,
        fechaVencimiento: new Date(c.fechaVencimiento),
        status: 'PENDIENTE',
      })),
    });
  }
}
```

### 3. Frontend - Tipos

#### `venta.ts` - Agregar nuevos tipos

```typescript
export interface ClienteAdicional {
  id: string;
  ventaId: string;
  clienteId: string;
  cliente: Cliente;
}

export interface Comision {
  id: string;
  ventaId: string;
  promotorId: string;
  promotor: Promotor;
  monto: number;
  pagado: boolean;
  fechaPago?: string;
}

export interface Promotor {
  id: string;
  userId: string;
  user: User;
  tipo: string;
  porcentajeComision: number;
}

export interface CuotaPersonalizada {
  numeroCuota: number;
  monto: number;
  fechaVencimiento: string;
}

export interface Baucher {
  id: string;
  url: string;
  tipo: string;
}

// Actualizar interface Venta
export interface Venta {
  // ... campos existentes ...
  precioLote: number;
  descuento: number;
  // precioVenta ya existe
  clientesAdicionales?: ClienteAdicional[];
  cuotasFijas: boolean;
  comisiones?: Comision[];
  bauchers?: Baucher[];
  observaciones?: string;
}
```

### 4. Frontend - VentaFormModal.tsx

**ACTUALIZACIÓN COMPLETA DEL FORMULARIO**

#### Secciones del formulario:

1. **Información del Lote** (existente, modificar)
   - Proyecto (puede venir pre-seleccionado)
   - Lote (mostrar: Manzana-Numero, área, **precio original del lote**)

2. **Información de Clientes** (nueva sección)
   - Cliente Principal (selector)
   - Botón "+ Agregar Cliente Adicional"
   - Lista de clientes adicionales (removibles)

3. **Precio y Descuento** (nueva sección)
   - Precio Original del Lote: `{precioLote}` (solo lectura, obtenido del lote seleccionado)
   - Descuento: input numérico
   - **Precio Final de Venta: `{precioLote - descuento}`** (calculado, destacado)
   - Moneda: Soles / Dólares

4. **Tipo de Venta**
   - Radio buttons: Contado / Financiado

5. **Detalles de Financiamiento** (solo si FINANCIADO)
   - Inicial (requerido)
   - Saldo (auto-calculado: precioVenta - inicial)
   - Baucher de Inicial (file upload)

   **5.1. Configuración de Intereses**
   - Checkbox: "Aplicar intereses"
   - Si aplica intereses:
     - Tasa de Interés (%)
     - Tipo de Interés: Simple / Compuesto

   **5.2. Configuración de Cuotas**
   - Número de Cuotas
   - Frecuencia de Pago: Mensual/Bimestral/Trimestral/Semestral/Anual
   - Radio buttons: "Cuotas Fijas" / "Cuotas Personalizadas"

   **5.2.1. Si Cuotas Fijas:**
   - Mostrar preview de cuota calculada
   - Info: "Se generarán {numeroCuotas} cuotas iguales de {monto} cada una"

   **5.2.2. Si Cuotas Personalizadas:**
   - Tabla editable con columnas:
     - # Cuota
     - Monto (input)
     - Fecha Vencimiento (date picker)
   - Botón "+ Agregar Cuota"
   - Validación: suma de cuotas debe = saldo

6. **Comisiones de Promotores** (nueva sección)
   - Botón "+ Agregar Promotor"
   - Tabla de promotores:
     - Promotor (selector)
     - Comisión (input)
     - Acción: Eliminar
   - Mostrar: Total Comisiones

7. **Documentos** (nueva sección)
   - Baucher de Venta (si es CONTADO - file upload)
   - Observaciones (textarea)

#### Lógica del formulario:

```typescript
const [formState, setFormState] = useState({
  // Lote
  proyectoId: '',
  loteId: '',
  precioLote: 0, // obtenido del lote seleccionado

  // Clientes
  clientePrincipalId: '',
  clientesAdicionales: [],

  // Precio
  descuento: 0,
  precioVenta: 0, // calculado: precioLote - descuento
  moneda: 'PEN',

  // Tipo
  tipo: 'CONTADO',

  // Financiamiento
  inicial: 0,
  saldo: 0, // calculado: precioVenta - inicial
  conInteres: false,
  tasaInteres: 0,
  tipoInteres: 'SIMPLE',
  numeroCuotas: 0,
  frecuenciaPago: 'MENSUAL',
  cuotasFijas: true,
  cuotasPersonalizadas: [],

  // Comisiones
  comisiones: [],

  // Bauchers
  bauchers: [],

  // Observaciones
  observaciones: '',
});

// Al seleccionar lote, obtener su precio
const handleLoteChange = async (loteId) => {
  const lote = lotes.find(l => l.id === loteId);
  if (lote) {
    setFormState(prev => ({
      ...prev,
      loteId,
      precioLote: lote.precio,
      precioVenta: lote.precio - prev.descuento,
    }));
  }
};

// Al cambiar descuento, recalcular precio de venta
const handleDescuentoChange = (descuento) => {
  setFormState(prev => ({
    ...prev,
    descuento,
    precioVenta: prev.precioLote - descuento,
  }));
};
```

### 5. Componentes Auxiliares a Crear

#### `ClienteSelector.tsx`
- Selector de cliente con búsqueda
- Muestra: nombre, apellido, documento

#### `PromotorComisionItem.tsx`
- Fila de tabla para promotor y su comisión
- Selector de promotor
- Input de monto
- Botón eliminar

#### `CuotaPersonalizadaItem.tsx`
- Fila de tabla para cuota personalizada
- Input de monto
- Date picker de fecha vencimiento
- Botón eliminar

#### `FileUpload.tsx`
- Componente para subir archivos (bauchers)
- Preview de imagen/PDF
- Progreso de subida

### 6. API para Subida de Archivos

Crear endpoint en backend:

```typescript
// upload.controller.ts
@Post('upload/baucher')
@UseInterceptors(FileInterceptor('file'))
async uploadBaucher(@UploadedFile() file: Express.Multer.File) {
  // Guardar en storage (local o cloud)
  const url = await this.storageService.save(file);
  return { url };
}
```

### 7. Validaciones Frontend

- Precio de venta > 0
- Si FINANCIADO:
  - Inicial < Precio de venta
  - Si con intereses: tasa > 0
  - Si cuotas personalizadas: suma = saldo
  - Baucher de inicial requerido
- Si CONTADO:
  - Baucher de venta requerido

### 8. Testing

**Casos de prueba:**

1. Venta al contado simple
2. Venta financiada sin intereses, cuotas fijas
3. Venta financiada con intereses simples, cuotas fijas
4. Venta financiada con intereses compuestos, cuotas fijas
5. Venta financiada sin intereses, cuotas personalizadas
6. Venta con múltiples clientes
7. Venta con múltiples promotores y comisiones
8. Venta con descuento
9. Validación de bauchers requeridos

## Orden de Implementación Sugerido

1. ✅ Actualizar schema de Prisma (COMPLETADO)
2. Actualizar CreateVentaDto con todos los campos
3. Actualizar ventas.service.ts método create()
4. Crear endpoint de upload de archivos
5. Actualizar tipos de TypeScript en frontend
6. Crear componentes auxiliares (FileUpload, ClienteSelector, etc.)
7. Actualizar VentaFormModal completamente
8. Testing exhaustivo

## Notas Importantes

- Los bauchers deben guardarse en un storage seguro (AWS S3, local storage, etc.)
- Las cuotas personalizadas requieren validación estricta
- El precio del lote se obtiene automáticamente, pero puede haber descuentos
- Soportar múltiples clientes es crítico para casos de copropiedad
- Las comisiones de promotores son fundamentales para el negocio
- Debe haber validación de que los bauchers existan antes de aprobar la venta

## Estado de los Servidores

- Frontend: http://localhost:5174
- Backend: Requiere reinicio después de actualizar DTOs y service
