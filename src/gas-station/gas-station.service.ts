import { Injectable } from '@nestjs/common';

@Injectable()
export class GasStationService {
  create() {
    return 'This action adds a new gasStation';
  }

  findAll() {
    return `This action returns all gasStation`;
  }
}
