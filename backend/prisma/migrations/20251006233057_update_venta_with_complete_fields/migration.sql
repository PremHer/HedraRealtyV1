/*
  Warnings:

  - Added the required column `precioLote` to the `ventas` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ventas" ADD COLUMN     "cuotasFijas" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "descuento" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "observaciones" TEXT,
ADD COLUMN     "precioLote" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "venta_clientes" (
    "id" TEXT NOT NULL,
    "ventaId" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "esPrincipal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "venta_clientes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "venta_clientes_ventaId_clienteId_key" ON "venta_clientes"("ventaId", "clienteId");

-- AddForeignKey
ALTER TABLE "venta_clientes" ADD CONSTRAINT "venta_clientes_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "ventas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "venta_clientes" ADD CONSTRAINT "venta_clientes_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
