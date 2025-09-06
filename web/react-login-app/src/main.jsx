import '@shopify/polaris/build/esm/styles.css';
import { AppProvider } from '@shopify/polaris';
import React from 'react';
import ReactDOM from 'react-dom/client';
import Login from './Login.jsx';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom'

const App = () => {

  return (
    <AppProvider i18n={{}}>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
        </Routes>
      </Router>
    </AppProvider>
  );
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
