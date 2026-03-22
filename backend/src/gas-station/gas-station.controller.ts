import {
  Controller,
  FileTypeValidator,
  Get,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { GasStationService } from './gas-station.service';
import { GasStationGuard } from './gas-station.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('gas-station')
export class GasStationController {
  constructor(private readonly gasStationService: GasStationService) {}

  @Post()
  @UseGuards(GasStationGuard)
  @UseInterceptors(FileInterceptor('file'))
  async registerGasStations(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new FileTypeValidator({
            fileType:
              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.gasStationService.registerGasStations(file);
  }

  @Get()
  async getAll() {
    return this.gasStationService.getAll();
  }
}
