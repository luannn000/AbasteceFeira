import { Controller, Get, Post } from '@nestjs/common';
import { GasStationService } from './gas-station.service';

@Controller('gas-station')
export class GasStationController {
  constructor(private readonly gasStationService: GasStationService) {}

  @Post()
  create() {
    return this.gasStationService.create();
  }

  @Get()
  findAll() {
    return this.gasStationService.findAll();
  }
}
