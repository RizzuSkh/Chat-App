import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unseenMessages, setUnseenMessages] = useState({});

  const { socket, axios, currentUser } = useContext(AuthContext);

  // Fetch users + unseen counts
  const getUsers = async () => {
    try {
      const { data } = await axios.get("/api/messages/users");
      if (data.success) {
        setUsers(data.users || []);
        setUnseenMessages(data.unseenMessages || {});
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Get messages for selected user
  const getMessages = async (userId) => {
    try {
      const { data } = await axios.get(`/api/messages/${userId}`);
      if (data.success) setMessages(data.messages || data.message || []);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // send message to selected user
  const sendMessage = async (messageData) => {
    try {
      if (!selectedUser) return toast.error("Select a user to send message");
      const { data } = await axios.post(`/api/messages/send/${selectedUser._id}`, messageData);
      if (data.success) {
        setMessages((prev) => [...prev, data.newMessage]);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  // handle incoming socket messages
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      // if currently chatting with that user, append and mark seen
      if (selectedUser && newMessage.senderId === selectedUser._id) {
        newMessage.seen = true;
        setMessages((prev) => [...prev, newMessage]);
        // notify backend to mark as seen
        axios.put(`/api/messages/mark/${newMessage._id}`).catch(() => {});
      } else {
        // increase unseen counter
        setUnseenMessages((prev) => ({
          ...prev,
          [newMessage.senderId]: (prev[newMessage.senderId] || 0) + 1,
        }));
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("getOnlineUsers", (list) => {
      // keep online users if you want here, but AuthContext handles it
      // no-op or you could refresh users to show online dots
      getUsers();
    });

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("getOnlineUsers");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, selectedUser]);

  // refetch users when currentUser or socket changes
  useEffect(() => {
    if (currentUser) getUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, socket]);

  // when selectedUser changes, load messages and reset unseen count for them
  useEffect(() => {
    if (selectedUser) {
      getMessages(selectedUser._id);
      setUnseenMessages((prev) => ({ ...prev, [selectedUser._id]: 0 }));
    } else {
      setMessages([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedUser]);

  return (
    <ChatContext.Provider
      value={{
        messages,
        users,
        selectedUser,
        getUsers,
        getMessages,
        sendMessage,
        setSelectedUser,
        unseenMessages,
        setUnseenMessages,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};
