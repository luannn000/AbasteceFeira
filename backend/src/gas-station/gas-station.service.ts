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
import { LocationIQResponse } from 'src/locationiq/responses/locationiq.response';
import { Product } from './entities/product.entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';

@Injectable()
export class GasStationService {
  private readonly logger: Logger = new Logger(GasStationService.name);

  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly config: ConfigService,
    private readonly locationIQService: HttpService,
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

    const gasStationsToMap = this.getFeiraDeSantanaGasStations(rows);

    const uniqueCeps = new Set<number>();
    for (const f of gasStationsToMap) {
      if (!uniqueCeps.has(f.CEP)) {
        await this.createGasStation(f);
        uniqueCeps.add(f.CEP);
      }
    }

    const gasStations = await this.gasStationRepository.find();

    this.logger.debug(gasStationsToMap);
    for (const f of gasStationsToMap) {
      this.logger.debug(f);
      await this.createProduct(
        f,
        gasStations.find((g) => g.cep == f.CEP),
      );
    }

    const toCache = await this.gasStationRepository.find({
      relations: {
        products: true,
      },
    });
    await this.cacheManager.set('gas-stations', toCache);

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
    await this.cacheManager.set('gas-stations', gasStations);
    return gasStations;
  }

  private getFeiraDeSantanaGasStations(rows: ANPColumns[]) {
    const gasStationsToMap = rows.filter(
      (row) => row['MUNICÍPIO'] === 'FEIRA DE SANTANA',
    );

    if (gasStationsToMap.length <= 0)
      throw new BadRequestException(
        'Feira de Santana length less than or equal to 0',
      );

    return gasStationsToMap;
  }

  private async geocodeWithFallback(
    f: ANPColumns,
  ): Promise<LocationIQResponse | null> {
    const queries: string[] = [];

    if (f.FANTASIA) {
      queries.push(
        `${f.FANTASIA}, ${f.ENDEREÇO}, ${f.MUNICÍPIO}, Bahia, Brazil`,
      );
    }

    queries.push(
      `${f.ENDEREÇO}, ${f.NÚMERO}, ${f.BAIRRO}, ${f.MUNICÍPIO}, Bahia, Brazil`,
    );

    queries.push(`${f.ENDEREÇO}, ${f.MUNICÍPIO}, Bahia, Brazil`);

    queries.push(`${f.CEP}, Feira de Santana, Bahia, Brazil`);

    for (const query of queries) {
      try {
        const { data } = await this.locationIQService.axiosRef.get<
          LocationIQResponse[]
        >('search', {
          params: {
            q: query,
            key: this.config.getOrThrow<string>('LOCATIONIQ_API_KEY'),
            format: 'json',
          },
        });

        if (data && data.length > 0) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          return data[0];
        }
      } catch (error) {
        if (error instanceof AxiosError && error.response?.status !== 404) {
          this.logger.error(
            `Unexpected geocoding error for ${query}: ${error.message}`,
          );
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    return null;
  }

  private async createGasStation(f: ANPColumns) {
    const data = await this.geocodeWithFallback(f);

    if (!data) return;

    // this.logger.debug(query);
    // this.logger.debug(data);

    // this.logger.debug(`Lon: ${data.lon}`);
    // this.logger.debug(`Lat: ${data.lat}`);

    // this.logger.debug(`Parsed Lon: ${data.lon}`);
    // this.logger.debug(`Parsed Lat: ${data.lat}`);

    const gasStation = this.gasStationRepository.create();
    gasStation.tradeName = f.FANTASIA ?? f.RAZÃO;
    gasStation.brand = f.BANDEIRA;
    gasStation.cep = f.CEP;
    gasStation.cnpj = f.CNPJ.toString();
    gasStation.neighborhood = f.BAIRRO;
    gasStation.collectionDate = this.xlsxService.excelDateToJs(
      f['DATA DA COLETA'],
    );
    gasStation.coordinates = {
      type: 'Point',
      coordinates: [parseFloat(data.lon), parseFloat(data.lat)],
    };

    await this.gasStationRepository.save(gasStation);
    this.logger.log(`Posto de gasolina criado - ${f.RAZÃO}`);

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  private async createProduct(f: ANPColumns, g: GasStation | undefined) {
    const product = new Product();
    product.name = f.PRODUTO;
    product.measurement = f['UNIDADE DE MEDIDA'];
    product.resalePrice = f['PREÇO DE REVENDA'];

    if (!g)
      throw new NotFoundException(
        `Posto de gasolina da linha ${f.__rowNum__} não encontrado`,
      );

    product.gasStation = g;

    await this.productRepository.save(product);
  }
}
