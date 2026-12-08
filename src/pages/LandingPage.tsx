import React from 'react';
import { Navigate } from 'react-router-dom';
import { CeremonyExperience } from '../components/common/CeremonyExperience';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  return <CeremonyExperience mode="landing" />;
};
