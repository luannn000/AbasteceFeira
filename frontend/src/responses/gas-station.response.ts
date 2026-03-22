import type { Product } from "./product.response";

export interface GasStation {
  id: string;
  tradeName: string;
  brand: string;
  cnpj: string;
  cep: string;
  coordinates: {
    type: string;
    coordinates: [number, number];
  };
  collectionDate: Date;
  products: Product[];
}
