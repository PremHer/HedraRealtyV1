-- AlterTable
ALTER TABLE "proyectos" ADD COLUMN     "areaTotal" DOUBLE PRECISION,
ADD COLUMN     "ciudad" TEXT,
ADD COLUMN     "codigoPostal" TEXT,
ADD COLUMN     "departamento" TEXT,
ADD COLUMN     "fechaFinalizacion" TIMESTAMP(3),
ADD COLUMN     "fechaInicio" TIMESTAMP(3),
ADD COLUMN     "provincia" TEXT;
