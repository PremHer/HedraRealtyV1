# Resumen de Sesión - Actualización Módulo de Ventas

## ✅ COMPLETADO en esta sesión:

### 1. Actualización del Módulo de Lotes
- ✅ Agregado campo `coordenadas` al modelo Lote
- ✅ Área ahora se calcula automáticamente desde las 4 dimensiones
- ✅ Formulario de lotes actualizado:
  - Campo área removido (ahora es cálculo automático)
  - Las 4 dimensiones son obligatorias
  - Se muestra área calculada en tiempo real
  - Campo coordenadas agregado
- ✅ Migración aplicada: `20251006224741_add_lote_coordenadas_field`

### 2. Pestaña de Ventas en Proyecto
- ✅ Agregada pestaña "Ventas" en ProyectoDetailPage
- ✅ Creado componente VentasTab que muestra:
  - Lista de ventas del proyecto
  - Filtros (solo activas / todas)
  - Tarjetas de resumen (total, contado, financiado)
  - Botón "Nueva Venta" con proyecto pre-seleccionado
  - Funcionalidad de revertir ventas
- ✅ VentaFormModal actualizado para recibir `proyectoIdProp`

### 3. Actualización de Schema para Ventas Avanzadas
- ✅ Modelo `Venta` actualizado con campos:
  - `precioLote`: Precio original del lote
  - `descuento`: Descuento aplicado
  - `precioVenta`: Precio final (precioLote - descuento)
  - `cuotasFijas`: Boolean para cuotas iguales vs personalizadas
  - `observaciones`: Text field para notas
- ✅ Nuevo modelo `VentaCliente` para múltiples clientes (copropiedad)
- ✅ Migración aplicada: `20251006233057_update_venta_with_complete_fields`
- ✅ Relaciones actualizadas en modelo `Cliente`

### 4. DTOs Actualizados
- ✅ `CreateVentaDto` completamente reescrito con:
  - DTOs auxiliares: `ClienteAdicionalDto`, `ComisionDto`, `CuotaPersonalizadaDto`, `BaucherDto`
  - Todos los campos nuevos validados
  - Documentación completa con ApiProperty
  - Validaciones con class-validator

## 📋 PENDIENTE (próxima sesión):

### Backend:

1. **ventas.service.ts** - Actualizar método `create()`:
   ```typescript
   // 1. Obtener precio del lote automáticamente
   const precioLote = lote.precio;
   const descuento = createVentaDto.descuento || 0;
   const precioVenta = precioLote - descuento;

   // 2. Crear clientes adicionales
   if (clientesAdicionales) {
     await this.prisma.ventaCliente.createMany({...});
   }

   // 3. Crear comisiones
   if (comisiones) {
     await this.prisma.comision.createMany({...});
   }

   // 4. Guardar bauchers
   if (bauchers) {
     await this.prisma.baucher.createMany({...});
   }

   // 5. Generar cuotas (fijas o personalizadas)
   if (cuotasFijas) {
     // Usar lógica existente de generación automática
   } else {
     // Usar cuotasPersonalizadas del DTO
   }
   ```

2. **upload.module.ts + upload.controller.ts** - Nuevo módulo para subir archivos:
   ```typescript
   @Post('upload/baucher')
   @UseInterceptors(FileInterceptor('file'))
   async uploadBaucher(@UploadedFile() file) {
     const filename = `${Date.now()}-${file.originalname}`;
     const path = `uploads/bauchers/${filename}`;
     // Guardar archivo
     return { url: path };
   }
   ```

### Frontend:

1. **Actualizar tipos** (`frontend/src/types/venta.ts`):
   ```typescript
   export interface ClienteAdicional {
     id: string;
     clienteId: string;
     cliente: Cliente;
   }

   export interface Comision {
     promotorId: string;
     monto: number;
   }

   export interface CuotaPersonalizada {
     numeroCuota: number;
     monto: number;
     fechaVencimiento: string;
   }

   export interface Baucher {
     url: string;
     tipo: string;
   }

   // Actualizar Venta con nuevos campos
   ```

2. **Crear componente FileUpload.tsx**:
   ```typescript
   interface FileUploadProps {
     onUpload: (url: string) => void;
     accept?: string;
     label: string;
   }
   ```

3. **REESCRIBIR COMPLETAMENTE VentaFormModal.tsx**:

   **Estructura del formulario (7 secciones):**

   **A. Información del Lote**
   - Proyecto (selector, puede venir pre-seleccionado)
   - Lote (selector, muestra: Manzana-Numero, área, precio)
   - Al seleccionar lote → auto-llenar `precioLote`

   **B. Información de Clientes**
   - Cliente Principal (selector requerido)
   - Botón "+ Agregar Cliente Adicional"
   - Lista de clientes adicionales (con botón eliminar c/u)

   **C. Precio y Descuento**
   - Precio Original del Lote: `{precioLote}` (readonly, auto-obtenido)
   - Descuento: input numérico
   - **Precio Final de Venta**: `{precioLote - descuento}` (destacado, readonly)
   - Moneda: selector (PEN/USD)

   **D. Tipo de Venta**
   - Radio buttons: CONTADO / FINANCIADO

   **E. Detalles de Financiamiento** (solo si FINANCIADO)

   E.1. Inicial y Saldo
   - Inicial: input requerido
   - Saldo: `{precioVenta - inicial}` (readonly)
   - Baucher de Inicial: FileUpload (requerido)

   E.2. Configuración de Intereses
   - Checkbox "Aplicar intereses"
   - Si checked:
     - Tasa de Interés (%): input
     - Tipo: selector (Simple/Compuesto)

   E.3. Configuración de Cuotas
   - Número de Cuotas: input
   - Frecuencia: selector (Mensual/Bimestral/etc)
   - Radio: "Cuotas Fijas" vs "Cuotas Personalizadas"

   E.3.1. Si Cuotas Fijas:
   - Preview: "Se generarán X cuotas de S/ Y cada una"

   E.3.2. Si Cuotas Personalizadas:
   - Tabla editable:
     - Columnas: # | Monto | Fecha Vencimiento | Acción
     - Botón "+ Agregar Cuota"
     - Validación: suma de cuotas = saldo

   **F. Comisiones de Promotores**
   - Botón "+ Agregar Promotor"
   - Tabla:
     - Promotor (selector)
     - Comisión (input)
     - Acción (eliminar)
   - Total Comisiones: `{suma}`

   **G. Documentos y Observaciones**
   - Baucher de Venta (FileUpload, requerido si CONTADO)
   - Observaciones: textarea

   **Lógica de validación:**
   ```typescript
   const validate = () => {
     if (!precioVenta || precioVenta <= 0) return false;

     if (tipo === 'FINANCIADO') {
       if (!inicial || inicial >= precioVenta) return false;
       if (!baucherInicial) return false;
       if (conInteres && (!tasaInteres || tasaInteres <= 0)) return false;
       if (!cuotasFijas) {
         const sumaCuotas = cuotasPersonalizadas.reduce(...);
         if (sumaCuotas !== saldo) return false;
       }
     }

     if (tipo === 'CONTADO' && !baucherVenta) return false;

     return true;
   };
   ```

## Estado de los Servidores:
- Frontend: http://localhost:5174
- Backend: Corriendo (requiere reinicio después de cambios en service)

## Próximos Pasos (en orden):

1. Actualizar `ventas.service.ts` método `create()` con todos los nuevos campos
2. Crear módulo de upload de archivos
3. Actualizar tipos de frontend
4. Crear componente FileUpload
5. Reescribir VentaFormModal completo
6. Testing exhaustivo

## Archivos Modificados en esta Sesión:

### Backend:
- `backend/prisma/schema.prisma` (Venta model + VentaCliente model)
- `backend/src/modules/lotes/dto/create-lote.dto.ts`
- `backend/src/modules/lotes/lotes.service.ts`
- `backend/src/modules/ventas/dto/create-venta.dto.ts` ✅

### Frontend:
- `frontend/src/types/lote.ts`
- `frontend/src/components/modals/LoteFormModal.tsx`
- `frontend/src/pages/proyectos/ProyectoDetailPage.tsx`
- `frontend/src/pages/proyectos/tabs/VentasTab.tsx` (nuevo)
- `frontend/src/components/modals/VentaFormModal.tsx` (actualización parcial)

## Migraciones Aplicadas:
1. `20251006224741_add_lote_coordenadas_field`
2. `20251006233057_update_venta_with_complete_fields`

## Plan Detallado:
Ver archivo `VENTAS_UPGRADE_PLAN.md` para especificaciones completas.
