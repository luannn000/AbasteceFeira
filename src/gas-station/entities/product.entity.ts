import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { GasStation } from './gas-station.entity';

@Entity()
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  measurement: string;

  @Column()
  resalePrice: number;

  @ManyToOne(() => GasStation)
  gasStation: GasStation;
}
