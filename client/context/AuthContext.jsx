import { createContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [authUser, setAuthUser] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [socket, setSocket] = useState(null);

  // Set axios auth header whenever token changes
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const checkAuth = async () => {
    try {
      if (!token) return;
      const { data } = await axios.get("/api/auth/check-auth");
      if (data.success) {
        setAuthUser(data.user);
        connectSocket(data.user);
      } else {
        setAuthUser(null);
        setToken(null);
        localStorage.removeItem("token");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      setAuthUser(null);
      setToken(null);
      localStorage.removeItem("token");
    }
  };

  const login = async (type, credentials) => {
    try {
      const { data } = await axios.post(`/api/auth/${type}`, credentials);
      if (data.success) {
        setToken(data.token);
        localStorage.setItem("token", data.token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

        setAuthUser(data.userData || data.user);
        connectSocket(data.userData || data.user);
        toast.success(data.message || "Authenticated");
      } else {
        toast.error(data.message || "Authentication failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setAuthUser(null);
    setOnlineUsers([]);
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }
    delete axios.defaults.headers.common["Authorization"];
    toast.success("Logged out successfully");
  };

  // ---------------------- Update Profile ----------------------
  const updateProfile = async (body, isFormData = false) => {
    try {
      const config = isFormData
        ? {} // Axios will automatically set Content-Type for FormData
        : { headers: { "Content-Type": "application/json" } };

      const { data } = await axios.put("/api/auth/update-profile", body, config);

      if (data.success) {
        setAuthUser(data.user);
        toast.success("Profile updated successfully ✅");
        return data.user;
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
      console.error("Update profile error:", error);
    }
  };

  const connectSocket = (userData) => {
    if (!userData) return;
    if (socket && socket.connected) return;

    const s = io(backendUrl, {
      query: { userId: userData._id },
      transports: ["websocket"],
    });

    setSocket(s);

    s.on("connect", () => {
      console.log("Socket connected:", s.id);
    });

    s.on("getOnlineUsers", (userIds) => {
      setOnlineUsers(userIds);
    });

    s.on("disconnect", () => {
      setOnlineUsers([]);
    });
  };

  useEffect(() => {
    return () => {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    };
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      checkAuth();
    }
  }, [token]);

  const value = {
    axios,
    currentUser: authUser,
    authUser,
    onlineUsers,
    socket,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
