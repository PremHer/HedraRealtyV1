import { Module, Global } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';
import { GeolocationService } from '../../common/services/geolocation.service';
import { UserAgentParserService } from '../../common/services/user-agent-parser.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [AuditController],
  providers: [AuditService, GeolocationService, UserAgentParserService],
  exports: [AuditService, GeolocationService, UserAgentParserService],
})
export class AuditModule {}
