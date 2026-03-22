import type { GasStation } from "./gas-station.response";

export interface Product {
  id: string;
  name: string;
  measurement: string;
  resalePrice: number;
  gasStation: GasStation;
}
