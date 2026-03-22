import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        baseURL: 'https://www.cepaberto.com/api/v3',
        headers: {
          Authorization: config.getOrThrow<string>('CEP_ABERTO_TOKEN'),
        },
      }),
    }),
  ],
  exports: [HttpModule],
})
export class CepAbertoModule {}
