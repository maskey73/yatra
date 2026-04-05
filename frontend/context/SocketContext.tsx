'use client';

import { createContext, useContext, ReactNode } from 'react';

interface SocketContextType {
  isConnected: boolean;
  socket: null;
}

const SocketContext = createContext<SocketContextType>({
  isConnected: false,
  socket: null,
});

export function SocketProvider({ children }: { children: ReactNode }) {
  // Socket.io integration is handled server-side.
  // This client-side context is a lightweight placeholder that can be extended
  // with a real socket.io-client connection when needed.
  return (
    <SocketContext.Provider value={{ isConnected: false, socket: null }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}

export { SocketContext };
