import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import { CartProvider } from './context/CartContext';
import { ProductsProvider } from './context/ProductsContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { Header } from './components/LandingPage/Header';
import { Footer } from './components/LandingPage/Footer';
import { LandingPage } from './components/LandingPage';
import { About } from './components/About';
import { BlogDetail, BlogList } from './components/Blog';
import { ProductListing } from './components/ProductListing';
import { ProductDetail } from './components/ProductDetail';
import { Cart } from './components/Cart';
import { Checkout } from './components/Checkout';
import { Profile } from './components/Profile';
import { OrderConfirmation, OrderHistory } from './components/Orders';
import { Admin } from './components/Admin';
import { Login, Signup } from './components/Auth';
import { AdminRoute, ProtectedRoute } from './components/common';
import './App.css';

const App = () => {
  return (
    <UserProvider>
      <CartProvider>
        <CategoriesProvider>
        <ProductsProvider>
          <Router>
            <div className="app">
              <Header />
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/products/:categoryId" element={<ProductListing />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders"
                  element={
                    <ProtectedRoute>
                      <OrderHistory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/orders/:orderNumber"
                  element={
                    <ProtectedRoute>
                      <OrderConfirmation />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <Admin />
                    </AdminRoute>
                  }
                />
                <Route path="/blog" element={<BlogList />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
              </Routes>
              <Footer />
            </div>
          </Router>
        </ProductsProvider>
        </CategoriesProvider>
      </CartProvider>
    </UserProvider>
  );
};

export default App;
