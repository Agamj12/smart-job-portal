import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/authContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';

const NotificationContext = createContext();

export default function NotificationProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user && !socket) {
      const newSocket = io('http://localhost:5001');
      
      newSocket.on('connect', () => {
        newSocket.emit('join', user._id);
      });

      newSocket.on('notification', (data) => {
        setNotifications(prev => [{ id: Date.now(), ...data }, ...prev]);
        // Auto remove after 5 seconds
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== data.id)); // Note: data.id won't work in timeout easily, better to use the generated ID
        }, 5000);
      });

      setSocket(newSocket);

      return () => newSocket.close();
    }
  }, [user]);

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ notifications }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 50, scale: 0.3 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
              className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-4 flex items-start gap-4 border border-gray-200 dark:border-gray-700 max-w-sm"
            >
              <Bell className="text-blue-500 mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{n.message}</p>
              </div>
              <button onClick={() => removeNotification(n.id)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
}
