import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';

// Layout
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Landing from './pages/Landing';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import Verification from './pages/Verification';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-background text-textPrimary">
      <Navbar />
      
      <main className="flex-grow pt-20"> {/* PT-20 for navbar offset */}
        {/* AnimatePresence for page transitions */}
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/user" element={<UserDashboard />} />
            <Route path="/verify" element={<Verification />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<AdminLogin />} />
          </Routes>
        </AnimatePresence>
      </main>

      <Footer />
      
      <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#171717',
            color: '#ffffff',
            border: '1px solid #262626'
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
}

export default App;
