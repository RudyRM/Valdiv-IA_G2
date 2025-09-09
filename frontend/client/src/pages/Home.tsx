import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div>
      <h1>Página Home</h1>
      <Link to="/chat">Ir a Chat</Link>
    </div>
  );
};

export default Home;
