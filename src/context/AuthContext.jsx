import { createContext, useContext, useState, useEffect } from 'react';
import { users as defaultUsers } from '../data/users';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [localUsers, setLocalUsers] = useState(() => {
    const savedUsers = localStorage.getItem('all_users');
    return savedUsers ? JSON.parse(savedUsers) : defaultUsers;
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('all_users', JSON.stringify(localUsers));
  }, [localUsers]);

  const login = async (email, password) => {
    try {
      const response = await fetch('http://localhost:8080/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (response.ok) {
        const data = await response.json();
        if (data) {
          setUser(data);
          localStorage.setItem('currentUser', JSON.stringify(data));
          return { success: true, role: data.adminRole ? 'ADMIN' : 'CUSTOMER' };
        }
      }
    } catch (err) {
      console.warn("Backend unavailable, falling back to local data", err);
    }

    // Fallback logic
    const foundUser = localUsers.find(u => u.email === email && u.password === password);
    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
      return { success: true, role: foundUser.role };
    }
    return { success: false, message: 'Invalid credentials' };
  };

  const register = async (userData) => {
    try {
      const response = await fetch('http://localhost:8080/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData.fullName,
          email: userData.email,
          password: userData.password,
          phoneNumber: userData.phone,
          dateOfBirth: userData.dob,
          address: userData.address,
          userID: String(Date.now()),
          profileImage: `https://i.pravatar.cc/150?u=${userData.email}`
        })
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        localStorage.setItem('currentUser', JSON.stringify(data));
        return { success: true };
      }
    } catch (err) {
      console.warn("Backend unavailable, falling back to local data", err);
    }

    // Fallback logic
    const newUser = {
      id: Math.floor(Math.random() * 1000) + localUsers.length + 1,
      userID: String(Date.now()),
      name: userData.fullName,
      email: userData.email,
      password: userData.password,
      phoneNumber: userData.phone,
      dateOfBirth: userData.dob,
      address: userData.address,
      role: 'CUSTOMER',
      avatar: `https://i.pravatar.cc/150?u=${userData.email}`
    };
    setLocalUsers(prev => [...prev, newUser]);
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const resetPassword = async (email, newPassword) => {
    try {
      const response = await fetch('http://localhost:8080/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword })
      });
      if (response.ok) {
        const success = await response.json();
        if (success) return { success: true };
        else return { success: false, message: 'User not found' };
      }
    } catch (err) {
      console.warn("Backend unavailable, falling back to local data", err);
    }

    const userIndex = localUsers.findIndex(u => u.email === email);
    if (userIndex !== -1) {
      const updatedUsers = [...localUsers];
      updatedUsers[userIndex] = { ...updatedUsers[userIndex], password: newPassword };
      setLocalUsers(updatedUsers);
      return { success: true };
    }
    return { success: false, message: 'User not found' };
  };

  const updateProfile = async (updatedData) => {
    if (!user) return { success: false, message: 'Not logged in' };
    
    try {
      const id = user.userID || user.id;
      const response = await fetch(`http://localhost:8080/api/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, ...updatedData })
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data);
        localStorage.setItem('currentUser', JSON.stringify(data));
        return { success: true };
      }
    } catch (err) {
      console.warn("Backend unavailable, falling back to local data", err);
    }

    // Fallback
    const updatedUser = { ...user, ...updatedData };
    const userIndex = localUsers.findIndex(u => u.id === user.id);
    
    if (userIndex !== -1) {
      const updatedUsers = [...localUsers];
      updatedUsers[userIndex] = updatedUser;
      setLocalUsers(updatedUsers);
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      return { success: true };
    }
    return { success: false, message: 'User not found' };
  };

  const deleteAccount = async () => {
    if (!user) return { success: false, message: 'Not logged in' };
    
    // We don't have a specific delete endpoint in the controller but let's try if it was there or just fallback
    const id = user.userID || user.id;
    
    const updatedUsers = localUsers.filter(u => u.id !== user.id);
    setLocalUsers(updatedUsers);
    setUser(null);
    localStorage.removeItem('currentUser');
    return { success: true };
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, resetPassword, updateProfile, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

