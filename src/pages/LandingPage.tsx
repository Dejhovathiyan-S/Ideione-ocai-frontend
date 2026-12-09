import React from 'react';
import { CeremonyExperience } from '../components/common/CeremonyExperience';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return <CeremonyExperience mode={isAuthenticated ? 'authenticated' : 'landing'} />;
};
