import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/login';
import AdminDashboard from './pages/admindashboard';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import Ads from './pages/ads';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
         <Route index element={<HomePage />} />
         <Route path="/login" element={<Login />} />
         <Route path="/admin" element={<AdminDashboard />} />
         <Route path="/listings" element={<Ads/>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
export default App;