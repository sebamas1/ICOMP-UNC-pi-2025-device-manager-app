import { useCallback, useEffect, useState } from 'react';
import { getSensorHistory } from '../services/api.js';

export function useSensorData({ deviceId, sensorId, sensorType, pollMs }) {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    const data = await getSensorHistory({ deviceId, sensorId, sensorType });
    setReadings(Array.isArray(data) ? data : []);
    setLoading(false);
  }, [deviceId, sensorId, sensorType]);

  // "Leer ahora" y el polling resincronizan con el historial real del backend (ya throttleado
  // a una lectura cada 10s) en vez de inventar una fila local: así la lista nunca crece más
  // rápido de lo que el backend realmente registró.
  const fetchCurrent = fetchHistory;

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  useEffect(() => {
    if (!pollMs) return;
    const id = setInterval(fetchHistory, pollMs);
    return () => clearInterval(id);
  }, [pollMs, fetchHistory]);

  return { readings, loading, fetchHistory, fetchCurrent };
}
