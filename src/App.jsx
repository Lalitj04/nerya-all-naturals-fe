import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { CartProvider } from './context/CartContext';
import { Header } from './components/LandingPage/Header';
import { Footer } from './components/LandingPage/Footer';
import { LandingPage } from './components/LandingPage';
import { About } from './components/About';
import { BlogDetail } from './components/Blog/BlogDetail';
import { ProductListing } from './components/ProductListing';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { Login, Signup } from './components/Auth';
import { blogs } from './data/blogs';
import './App.css';

const App = () => {
  return (
    <UserProvider>
      <CartProvider>
        <Router>
          <div className="app">
            <Header />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<About />} />
              <Route path="/products/:category" element={<ProductListing />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/blog/:id" element={<BlogDetail blogs={blogs} />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
            </Routes>
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </UserProvider>
  );
};

export default App;
