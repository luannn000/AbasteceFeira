import { Module } from '@nestjs/common';
import { GasStationService } from './gas-station.service';
import { GasStationController } from './gas-station.controller';
import { LocationIQModule } from 'src/locationiq/locationiq.module';
import { XlsxModule } from 'src/xlsx/xlsx.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GasStation } from './entities/gas-station.entity';
import { Product } from './entities/product.entity';

@Module({
  imports: [
    LocationIQModule,
    XlsxModule,
    TypeOrmModule.forFeature([GasStation, Product]),
  ],
  controllers: [GasStationController],
  providers: [GasStationService],
})
export class GasStationModule {}
