import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    HttpModule.register({
      baseURL: `https://us1.locationiq.com/v1`,
    }),
  ],
  exports: [HttpModule],
})
export class LocationIQModule {}
