import { Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';
import Header from './components/Header';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BookList from './pages/BookList';
import MyBooks from './pages/MyBooks';
import ManageTransactions from './pages/ManageTransactions';
import ManageBooks from './pages/ManageBooks';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  return (
    <div className="app">
      <Header />
      <main className="container" style={{ padding: '2rem 1rem' }}>
        <Routes>
          <Route path="/" element={<BookList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/books" element={<BookList />} />

          {/* Admin Routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute roles={['librarian', 'superadmin']}>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/books"
            element={
              <PrivateRoute roles={['librarian', 'superadmin']}>
                <ManageBooks />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <PrivateRoute roles={['librarian', 'superadmin']}>
                <ManageTransactions />
              </PrivateRoute>
            }
          />

          {/* Member Routes */}
          <Route
            path="/my-books"
            element={
              <PrivateRoute roles={['member']}>
                <MyBooks />
              </PrivateRoute>
            }
          />

        </Routes>
      </main>
    </div>
  );
}

export default App;
