import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

interface ConfigContextType {
  apiUrl: string;
  setApiUrl: (url: string) => void;
  isMockMode: boolean;
  setIsMockMode: (val: boolean) => void;
  connectionStatus: {
    online: boolean;
    checking: boolean;
    message: string;
  };
  recheckConnection: () => Promise<void>;
  resetToDefaults: () => Promise<void>;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export const ConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiUrl, setApiUrlState] = useState<string>(api.getBaseUrl());
  const [isMockMode, setIsMockModeState] = useState<boolean>(api.getMockMode());
  const [connectionStatus, setConnectionStatus] = useState({
    online: false,
    checking: true,
    message: 'Checking backend connection...',
  });

  const checkConnection = useCallback(async () => {
    setConnectionStatus((prev) => ({ ...prev, checking: true }));
    const res = await api.checkHealth();
    setConnectionStatus({
      online: res.online,
      checking: false,
      message: res.message,
    });
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection, apiUrl, isMockMode]);

  const setApiUrl = (url: string) => {
    api.setBaseUrl(url);
    setApiUrlState(url);
  };

  const setIsMockMode = (val: boolean) => {
    api.setMockMode(val);
    setIsMockModeState(val);
  };

  const resetToDefaults = async () => {
    await api.seedData();
  };

  return (
    <ConfigContext.Provider
      value={{
        apiUrl,
        setApiUrl,
        isMockMode,
        setIsMockMode,
        connectionStatus,
        recheckConnection: checkConnection,
        resetToDefaults,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
};

export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) throw new Error('useConfig must be used within ConfigProvider');
  return context;
};
