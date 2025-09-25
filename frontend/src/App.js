import React from 'react';
import BookingTable from './components/BookingTable';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Hazardous Booking Classifier</h1>
        <p>Automated classification system for waste disposal bookings</p>
      </header>
      <main className="App-main">
        <BookingTable />
      </main>
    </div>
  );
}

export default App;
