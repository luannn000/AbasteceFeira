import { HttpService } from '@nestjs/axios';
import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ANPColumns } from 'src/xlsx/interfaces/anp-columns.interface';
import { XlsxService } from 'src/xlsx/xlsx.service';
import { Repository } from 'typeorm';
import { GasStation } from './entities/gas-station.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CepAbertoResponse } from 'src/cep-aberto/responses/cep-aberto.response';
import { Product } from './entities/product.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class GasStationService {
  private readonly logger: Logger = new Logger(GasStationService.name);

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly cepAbertoService: HttpService,
    private readonly xlsxService: XlsxService,
    @InjectRepository(GasStation)
    private readonly gasStationRepository: Repository<GasStation>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async registerGasStations(file: Express.Multer.File) {
    await this.productRepository.deleteAll();
    await this.gasStationRepository.deleteAll();

    const rows = await this.xlsxService.readXlsx<ANPColumns>(file.buffer);

    const gasStationsToMap = rows.filter(
      (row) => row['MUNICÍPIO'] === 'FEIRA DE SANTANA',
    );

    if (gasStationsToMap.length <= 0)
      throw new BadRequestException(
        'Feira de Santana length less than or equal to 0',
      );

    let gasStations = await this.gasStationRepository.find();
    const uniqueCeps = new Set<number>();

    for (const f of gasStationsToMap) {
      const found =
        gasStations.find((g) => parseInt(g.cep) == f.CEP) ||
        uniqueCeps.has(f.CEP);

      if (!found) {
        const { data } = await this.cepAbertoService.axiosRef
          .get<CepAbertoResponse>('cep', {
            params: { cep: f.CEP },
          })
          .catch((err) => {
            throw new BadRequestException(err);
          });

        const gasStation = new GasStation();
        gasStation.tradeName = f.FANTASIA ?? f.RAZÃO;
        gasStation.brand = f.BANDEIRA;
        gasStation.cep = data.cep;
        gasStation.cnpj = f.CNPJ.toString();
        gasStation.collectionDate = this.xlsxService.excelDateToJs(
          f['DATA DA COLETA'],
        );
        gasStation.coordinates = {
          type: 'Point',
          coordinates: [parseFloat(data.longitude), parseFloat(data.latitude)],
        };

        uniqueCeps.add(f.CEP);
        this.gasStationRepository.save(gasStation);
        this.logger.log(`Posto de gasolina criado - ${f.RAZÃO}`);

        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    gasStations = await this.gasStationRepository.find();

    gasStationsToMap.map((f) => {
      const product = new Product();
      product.name = f.PRODUTO;
      product.measurement = f['UNIDADE DE MEDIDA'];
      product.resalePrice = f['PREÇO DE REVENDA'];

      const gasStation = gasStations.find((g) => parseInt(g.cep) == f.CEP);
      if (!gasStation)
        throw new NotFoundException(
          `Posto de gasolina da linha ${f.__rowNum__} não encontrado`,
        );

      product.gasStation = gasStation;

      this.productRepository.save(product);
    });

    const toCache = await this.gasStationRepository.find({
      relations: {
        products: true,
      },
    });
    this.cacheManager.set('gas-stations', toCache);

    return 'Postos de gasolinas mapeados';
  }

  async getAll() {
    const cache = await this.cacheManager.get<GasStation[]>('gas-stations');
    if (cache) return cache;

    const gasStations = await this.gasStationRepository.find({
      relations: {
        products: true,
      },
    });
    this.cacheManager.set('gas-stations', gasStations);
    return gasStations;
  }
}
