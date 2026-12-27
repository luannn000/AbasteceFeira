import { MapContainer, Marker, Popup, TileLayer, Tooltip } from "react-leaflet";
import useCenter from "../hooks/getCenter";
import "./App.css";
import { useQuery } from "@tanstack/react-query";
import { getAllGasStations } from "../services/gas-station.service";
import { gasStationMarker } from "../utils/icons";
import { formatCnpj } from "../utils/cnpj";
import { colors } from "../utils/colors";

function App() {
  const { center } = useCenter();
  const { data, isError, isLoading } = useQuery({
    queryKey: ["get-gas-stations"],
    queryFn: getAllGasStations,
  });

  if (!center || isLoading)
    return (
      <div className="loading">
        <span>Carregando</span>
      </div>
    );

  if (isError || !data)
    return (
      <div className="loading">
        <span>Ocorreu um erro</span>
      </div>
    );

  return (
    <>
      <MapContainer
        zoom={14}
        scrollWheelZoom={true}
        center={center}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          attribution="Contato: luancgoes100@gmail.com"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={center}>
          <Tooltip>Você</Tooltip>
        </Marker>
        {data.map((d) => (
          <Marker
            key={d.id}
            position={[
              d.coordinates.coordinates[1],
              d.coordinates.coordinates[0],
            ]}
            icon={gasStationMarker}
          >
            <Popup>
              <div className="info">
                <h3>{d.tradeName}</h3>
                <span>
                  <strong>Bandeira:</strong> {d.brand}
                </span>
                <span>
                  <strong>CNPJ:</strong> {formatCnpj(d.cnpj)}
                </span>
                <span>
                  <strong>Data de coleta:</strong>{" "}
                  {new Date(d.collectionDate).toLocaleDateString("pt-br")}
                </span>
                <div className="products">
                  {d.products.map((p, i) => (
                    <div
                      key={p.id}
                      className="product"
                      style={{ backgroundColor: colors[i % colors.length] }}
                    >
                      {p.name} - {p.resalePrice}/{p.measurement}
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <div className="map-source">
        Fonte dos dados: ANP (Agência Nacional do Petróleo, Gás Natural e
        Biocombustíveis).
      </div>
    </>
  );
}

export default App;
