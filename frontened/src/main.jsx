import React from 'react';
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
const stripePromise = loadStripe
("pk_test_51RrL1zQMHRRTDneqNLBSFqldrAQQL4qSAPgnb4oksY2OuYBWsKEBwXGUgphazd6g4sQ4idC2k75M1p247gFssLZp00dE06RtgV");


createRoot(document.getElementById('root')).render(

  <Elements stripe={stripePromise}>
            <BrowserRouter>
    <App />
  </BrowserRouter>
          </Elements>
  

);
