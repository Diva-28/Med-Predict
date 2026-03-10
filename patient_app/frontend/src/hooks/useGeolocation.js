import { useEffect, useState, useRef } from 'react';
import { authService } from '../services/api';

const useGeolocation = (enabled = true) => {
    const [location, setLocation] = useState(null);
    const [error, setError] = useState(null);
    const lastSyncTime = useRef(0);
    const syncInterval = 10000; // Sync every 10 seconds if position changes

    useEffect(() => {
        if (!enabled || !("geolocation" in navigator)) {
            return;
        }

        const handleSuccess = async (position) => {
            const { latitude, longitude } = position.coords;
            setLocation({ lat: latitude, lng: longitude });

            // Sync to backend if interval passed
            const now = Date.now();
            if (now - lastSyncTime.current > syncInterval) {
                try {
                    await authService.updateLocation(latitude, longitude);
                    lastSyncTime.current = now;
                    console.log("Location synced to backend:", latitude, longitude);
                } catch (err) {
                    console.error("Failed to sync location:", err);
                }
            }
        };

        const handleError = (error) => {
            setError(error.message);
            console.error("Geolocation error:", error);
        };

        const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 0
        });

        return () => navigator.geolocation.clearWatch(watchId);
    }, [enabled]);

    return { location, error };
};

export default useGeolocation;
