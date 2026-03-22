import type { GasStation } from "../responses/gas-station.response";
import api from "../server/api";

export async function getAllGasStations() {
  const { data } = await api.get<GasStation[]>("gas-station");
  return data;
}
