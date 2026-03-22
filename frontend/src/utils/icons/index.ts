import L from "leaflet";

export const gasStationMarker = L.icon({
  iconUrl: "/fuel.svg",
  className: "leaflet-div-icon",
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24],
});
