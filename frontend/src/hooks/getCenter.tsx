import { useEffect, useState } from "react";

function useCenter() {
  const [center, setCenter] = useState<[number, number]>();

  useEffect(() => {
    const onSuccess = (position: GeolocationPosition) => {
      setCenter([position.coords.latitude, position.coords.longitude]);
    };

    const onError = (error: GeolocationPositionError) => {
      console.error("Geolocation error:", error);

      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (retryError) => {
          console.error("Geolocation retry error:", retryError);
          setCenter([-12.2664, -38.9663]);
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 60000,
        },
      );
    };

    navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, []);

  return { center };
}

export default useCenter;
