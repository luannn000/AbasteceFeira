import { MapContainer, Marker, Popup, TileLayer, Tooltip } from "react-leaflet";
import useCenter from "../hooks/getCenter";
import "./App.css";
import { useQuery } from "@tanstack/react-query";
import { getAllGasStations } from "../services/gas-station.service";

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
    <MapContainer
      zoom={14}
      scrollWheelZoom={true}
      center={center}
      style={{ width: "100%", height: "100%" }}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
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
        ></Marker>
      ))}
    </MapContainer>
  );
}

export default App;
