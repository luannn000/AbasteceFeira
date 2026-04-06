export interface LocationIQResponse {
  osm_type: string;
  osm_id: string;
  lat: string;
  lon: string;
  class: string;
  type: string;
  importance: number;
  display_name: string;
  bbox: string[];
}
