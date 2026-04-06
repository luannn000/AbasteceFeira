import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import type { Point } from 'geojson';
import { Product } from './product.entity';

@Entity()
export class GasStation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  tradeName: string;

  @Column()
  brand: string;

  @Column({ unique: true })
  cnpj: string;

  @Column({ unique: true })
  cep: number;

  @Column()
  neighborhood: string;

  @Column({
    type: 'geography',
    spatialFeatureType: 'Point',
    srid: 4326,
  })
  coordinates: Point;

  @Column()
  collectionDate: Date;

  @OneToMany(() => Product, (p) => p.gasStation)
  products: Product[];
}
