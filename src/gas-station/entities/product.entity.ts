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

  @Column({ type: 'decimal' })
  resalePrice: number;

  @ManyToOne(() => GasStation, {
    cascade: true,
  })
  gasStation: GasStation;
}
