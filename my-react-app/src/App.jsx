import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/login';
import AdminDashboard from './pages/admindashboard';
import Layout from './components/Layout';
import HomePage from './pages/Home';
import Ads from './pages/ads';
import RegisterPage from './pages/register';
import Forum from './pages/forum';
import CreatePostModal from './components/CreatePostModal';
import ProtectedRoute from './ProtectedRoute';
import AnnonceDetails from './pages/AnnonceDetail';
import CreateAnnonce from './pages/CreateAnnonce';
import Favoris from './pages/favoris';
import ProfilPage from './pages/ProfilPage';
import ModifierProfil from './pages/ModifierProfil';
import Messages from './pages/messages';
import Admin from './pages/admin';

const App = () => {
  return (
    <BrowserRouter>
     <AuthProvider>
      <Routes>
        <Route path="/" element={<Layout />}>
         <Route index element={<HomePage />} />
         <Route path="/login" element={<Login />} />
         <Route path="/admind" element={<Admin />} />
         <Route path="/admin" element={
          <ProtectedRoute>
          <AdminDashboard />
          </ProtectedRoute>} />
         <Route path="/listings" element={<Ads/>} />
         <Route path="/register" element={<RegisterPage />} />
          <Route path="/profil"   element={<ProfilPage />} />

          <Route path="/profil/edit" element={
            <ProtectedRoute>
              <ModifierProfil />
            </ProtectedRoute>
          } />
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
<Route path="/messages/:id" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
         <Route path="/forum" element={<Forum />} />
         <Route path="/annonces/:id" element={<AnnonceDetails />} />
        <Route path="/annonces/create" element={
          <ProtectedRoute>
           <CreateAnnonce />
          </ProtectedRoute>} />
         <Route path="/forum/create" element={
         <ProtectedRoute>
          <CreatePostModal />
         </ProtectedRoute>
          } />
          <Route path="/favoris" element={
            <ProtectedRoute>
              <Favoris />
            </ProtectedRoute>
          } />  

        </Route>
      </Routes>
     </AuthProvider>
      
    </BrowserRouter>
  );
};
export default App;