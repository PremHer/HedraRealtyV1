import { PartialType } from '@nestjs/swagger';
import { CreateManzanaDto } from './create-manzana.dto';

export class UpdateManzanaDto extends PartialType(CreateManzanaDto) {}
