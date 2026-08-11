'use client';
import { useSocket } from '../hooks/useSocket';

export default function SocketProvider({ children }) {
  // This just mounts the hook at the top level
  useSocket();
  return <>{children}</>;
}
