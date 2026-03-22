import { Module } from '@nestjs/common';
import { GasStationService } from './gas-station.service';
import { GasStationController } from './gas-station.controller';
import { CepAbertoModule } from 'src/cep-aberto/cep-aberto.module';
import { XlsxModule } from 'src/xlsx/xlsx.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GasStation } from './entities/gas-station.entity';
import { Product } from './entities/product.entity';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    CacheModule,
    CepAbertoModule,
    XlsxModule,
    TypeOrmModule.forFeature([GasStation, Product]),
  ],
  controllers: [GasStationController],
  providers: [GasStationService],
})
export class GasStationModule {}
