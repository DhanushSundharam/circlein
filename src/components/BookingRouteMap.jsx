import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
// Public sample routes calculated by FOSSGIS OSRM from OpenStreetMap data (ODbL).
import routes from './bookingRoutes.json';

const MAP_CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  + ' · <a href="https://routing.openstreetmap.de/about.html">OSRM</a>'
  + ' · <a href="https://www.openstreetmap.org/fixthemap">Report a map issue</a>';
const FIT_OPTIONS = { paddingTopLeft: [28, 42], paddingBottomRight: [40, 24], maxZoom: 16, animate: false };
const VEHICLE_ICON = L.divIcon({
  className: 'booking-route-vehicle',
  html: '<span aria-hidden="true"></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

function RouteLayers({ coordinates, run, duration }) {
  const map = useMap();
  const vehicleRef = useRef(null);
  const roadRef = useRef(null);
  const start = coordinates[0];
  const end = coordinates.at(-1);

  useEffect(() => {
    const fit = () => {
      map.invalidateSize({ pan: false });
      map.fitBounds(coordinates, FIT_OPTIONS);
    };
    fit();
    if (!('ResizeObserver' in window)) return;
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, coordinates]);

  useEffect(() => {
    const vehicle = vehicleRef.current;
    const road = roadRef.current?.getElement();
    if (!vehicle || run === 0) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const distances = [0];
    for (let index = 1; index < coordinates.length; index += 1) {
      distances.push(distances[index - 1] + map.distance(coordinates[index - 1], coordinates[index]));
    }

    let frame;
    let startedAt;
    function stop() {
      cancelAnimationFrame(frame);
      vehicle.setOpacity(0);
      if (road) {
        road.style.removeProperty('stroke-dasharray');
        road.style.removeProperty('stroke-dashoffset');
        road.removeAttribute('pathLength');
      }
    }
    function advance(now) {
      startedAt ??= now;
      const progress = Math.min((now - startedAt) / duration, 1);
      if (progress >= 1 || motion.matches) {
        stop();
        return;
      }

      const distance = progress * distances.at(-1);
      const nextIndex = distances.findIndex((point, index) => index > 0 && point >= distance);
      const previous = coordinates[nextIndex - 1];
      const next = coordinates[nextIndex];
      const fraction = (distance - distances[nextIndex - 1]) / (distances[nextIndex] - distances[nextIndex - 1]);
      vehicle.setLatLng([
        previous[0] + (next[0] - previous[0]) * fraction,
        previous[1] + (next[1] - previous[1]) * fraction,
      ]);
      if (road) road.style.strokeDashoffset = 1 - progress;
      frame = requestAnimationFrame(advance);
    }

    if (road) {
      road.setAttribute('pathLength', '1');
      road.style.strokeDasharray = '1 1';
      road.style.strokeDashoffset = '1';
    }
    vehicle.setLatLng(coordinates[0]).setOpacity(1);
    frame = requestAnimationFrame(advance);
    return stop;
  }, [coordinates, duration, map, run]);

  return (
    <>
      <Polyline positions={coordinates} pathOptions={{ color: '#fff', weight: 8, opacity: 0.92 }} interactive={false} />
      <Polyline positions={coordinates} pathOptions={{ color: '#a68acb', weight: 4 }} interactive={false} />
      <Polyline ref={roadRef} positions={coordinates} pathOptions={{ className: 'booking-road-line', color: '#6631c8', weight: 4 }} interactive={false} />
      <CircleMarker center={start} radius={6} pathOptions={{ color: '#56249d', weight: 3, fillColor: '#fff', fillOpacity: 1 }} interactive={false} />
      <CircleMarker center={end} radius={7} pathOptions={{ color: '#fff', weight: 2, fillColor: '#147052', fillOpacity: 1 }} interactive={false} />
      <Marker ref={vehicleRef} position={start} opacity={0} icon={VEHICLE_ICON} interactive={false} keyboard={false} />
    </>
  );
}

RouteLayers.propTypes = {
  coordinates: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)).isRequired,
  duration: PropTypes.number.isRequired,
  run: PropTypes.number.isRequired,
};

export default function BookingRouteMap({ exampleId, label, run, duration }) {
  const { coordinates, distanceMeters } = routes[exampleId];
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const hasTile = useRef(false);
  const distance = (distanceMeters / 1000).toLocaleString('en-IN', { maximumFractionDigits: 1 });
  const tileEvents = {
    tileload() {
      hasTile.current = true;
      setTilesUnavailable(false);
    },
    tileerror() {
      if (!hasTile.current) setTilesUnavailable(true);
    },
  };

  return (
    <div className="booking-route-map" role="group" aria-label={label}>
      <MapContainer
        className="booking-route-leaflet"
        bounds={coordinates}
        boundsOptions={FIT_OPTIONS}
        scrollWheelZoom={false}
        dragging={window.matchMedia('(pointer: fine)').matches}
        zoomSnap={0.5}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={MAP_CREDIT}
          maxZoom={19}
          referrerPolicy="strict-origin-when-cross-origin"
          eventHandlers={tileEvents}
        />
        <RouteLayers coordinates={coordinates} run={run} duration={duration} />
      </MapContainer>
      <span className="booking-route-distance">{distance} km by road</span>
      {tilesUnavailable && <span className="booking-route-unavailable" role="status">Street map unavailable</span>}
    </div>
  );
}

BookingRouteMap.propTypes = {
  exampleId: PropTypes.oneOf(Object.keys(routes)).isRequired,
  label: PropTypes.string.isRequired,
  run: PropTypes.number.isRequired,
  duration: PropTypes.number.isRequired,
};
