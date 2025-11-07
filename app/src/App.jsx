import React from 'react';
import './App.css';
import RegForm from './components/auth/regForm';
import AuthForm from './components/auth/authForm';

function App() {
  return (
    <>
      <header className="header">
        <div className="header-txt">
          BOMBERGAME
        </div>
      </header>
      <div className="app-container">
        <div className="authBlock">
          <RegForm/>
          <AuthForm/>
        </div>
      </div>
    </>
  );
}

export default App;
