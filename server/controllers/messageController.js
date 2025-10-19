import Message from "../models/message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import { io, userSocketMap } from "../server.js";

// Get all users except current user
export const getUserForSideBar = async (req, res) => {
  try {
    const currentUserId = req.user._id;
    const users = await User.find({ _id: { $ne: currentUserId } }).select("-password");

    // Count unseen messages for each user
    const unseenMessages = {};
    for (const user of users) {
      unseenMessages[user._id] = await Message.countDocuments({
        senderId: user._id,
        receiverId: currentUserId,
        seen: false,
      });
    }

    res.json({ success: true, users, unseenMessages });
  } catch (error) {
    console.error("Get users error:", error);
    res.json({ success: false, message: error.message });
  }
};

// Get messages with a specific user
export const getMessage = async (req, res) => {
  try {
    const selectedUserId = req.params.id;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: selectedUserId },
        { senderId: selectedUserId, receiverId: myId },
      ],
    }).sort({ createdAt: 1 });

    await Message.updateMany({ senderId: selectedUserId, receiverId: myId }, { seen: true });
    res.json({ success: true, messages });
  } catch (error) {
    console.error("Get messages error:", error);
    res.json({ success: false, message: error.message });
  }
};

// Send message
export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const receiverId = req.params.id;
    const senderId = req.user._id;

    let imageUrl = null;
    if (image?.startsWith("data:image")) {
      const upload = await cloudinary.uploader.upload(image);
      imageUrl = upload.secure_url;
    }

    const newMessage = await Message.create({ senderId, receiverId, text, image: imageUrl });

    const receiverSocket = userSocketMap[receiverId];
    if (receiverSocket) {
      io.to(receiverSocket).emit("newMessage", newMessage);
    }

    res.json({ success: true, newMessage });
  } catch (error) {
    console.error("Send message error:", error);
    res.json({ success: false, message: error.message });
  }
};

// Mark a single message as seen
export const markMessageAsSeen = async (req, res) => {
  try {
    await Message.findByIdAndUpdate(req.params.id, { seen: true });
    res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};
