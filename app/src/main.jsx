import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

const elroot = document.getElementById("root");
const root = ReactDOM.createRoot(elroot);

root.render(
  React.createElement(React.StrictMode, null,
    React.createElement(App)
  )
)