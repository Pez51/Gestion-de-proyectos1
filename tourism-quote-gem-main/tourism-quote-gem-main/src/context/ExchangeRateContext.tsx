import React, { createContext, useContext, useState, useCallback } from 'react';

type ExchangeRateContextType = {
  rate: number | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setRateManually: (value: number) => void;
};

const ExchangeRateContext = createContext<ExchangeRateContextType | undefined>(undefined);

export const ExchangeRateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [rate, setRate] = useState<number | null>(3.75); // Default PEN/USD rate
  const [loading] = useState(false);

  const fetchRate = useCallback(async () => {
    // In standalone mode, use a default rate
    setRate(3.75);
  }, []);

  return (
    <ExchangeRateContext.Provider value={{ rate, loading, refresh: fetchRate, setRateManually: setRate }}>
      {children}
    </ExchangeRateContext.Provider>
  );
};

export const useExchangeRate = () => {
  const ctx = useContext(ExchangeRateContext);
  if (!ctx) throw new Error('useExchangeRate must be used within ExchangeRateProvider');
  return ctx;
};
