import { Navigate, Route, Routes } from "react-router";
import AppLayout from "./components/AppLayout";
import { GpsProvider } from "./hooks/useGps";
import { PreferencesProvider } from "./hooks/usePreferences";
import Welcome from "./pages/Welcome";
import MapPage from "./pages/MapPage";
import ParkingForm from "./pages/ParkingForm";
import ParkingSaved from "./pages/ParkingSaved";
import AdjustPin from "./pages/AdjustPin";
import MyCar from "./pages/MyCar";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <PreferencesProvider>
      <GpsProvider>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route element={<AppLayout />}>
            <Route path="/map" element={<MapPage />} />
            <Route path="/save" element={<ParkingForm />} />
            <Route path="/edit" element={<ParkingForm editing />} />
            <Route path="/saved" element={<ParkingSaved />} />
            <Route path="/adjust" element={<AdjustPin />} />
            <Route path="/car" element={<MyCar />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </GpsProvider>
    </PreferencesProvider>
  );
}
