import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import useAuth from "./hooks/useAuth";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Batches from "./pages/Batches";
import RegisterCatch from "./pages/RegisterCatch";
import BatchDetails from "./pages/BatchDetails";
import Processing from "./pages/Processing";
import Storage from "./pages/Storage";
import Inspections from "./pages/Inspections";
import Shipments from "./pages/Shipments";
import ShipmentDetails from "./pages/ShipmentDetails";
import QRPassport from "./pages/QRPassport";
import Compliance from "./pages/Compliance";
import ProvenanceExplorer from "./pages/ProvenanceExplorer";
import AuditTrail from "./pages/AuditTrail";
import SecurityDemo from "./pages/SecurityDemo";
import Reports from "./pages/Reports";

function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading SeaTrace...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <><Navbar/><div className="app-shell"><Sidebar/><main className="content"><Outlet/></main></div></>;
}

export default function App() {
  return <Routes>
    <Route path="/login" element={<Login/>}/>
    <Route element={<ProtectedLayout/>}>
      <Route path="/" element={<Dashboard/>}/>
      <Route path="/batches" element={<Batches/>}/>
      <Route path="/batches/:id" element={<BatchDetails/>}/>
      <Route path="/catch/register" element={<RegisterCatch/>}/>
      <Route path="/processing" element={<Processing/>}/>
      <Route path="/storage" element={<Storage/>}/>
      <Route path="/inspections" element={<Inspections/>}/>
      <Route path="/shipments" element={<Shipments/>}/>
      <Route path="/shipments/:id" element={<ShipmentDetails/>}/>
      <Route path="/qr" element={<QRPassport/>}/>
      <Route path="/compliance" element={<Compliance/>}/>
      <Route path="/provenance" element={<ProvenanceExplorer/>}/>
      <Route path="/audit" element={<AuditTrail/>}/>
      <Route path="/audit/security-demo" element={<SecurityDemo/>}/>
      <Route path="/reports" element={<Reports/>}/>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
