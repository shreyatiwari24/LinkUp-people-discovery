'use client';
import { Provider } from 'react-redux';
import { store } from '../store';
import SocketProvider from './SocketProvider';

export default function ReduxProvider({ children }) {
  return (
    <Provider store={store}>
      <SocketProvider>
        {children}
      </SocketProvider>
    </Provider>
  );
}
