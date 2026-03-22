import { useEffect, useState } from "react";

function useCenter() {
  const [center, setCenter] = useState<[number, number]>();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) =>
        setCenter([position.coords.latitude, position.coords.longitude]),
      () => setCenter([-12.2664, -38.9663]),
      { enableHighAccuracy: true },
    );
  }, []);

  return { center };
}

export default useCenter;
