import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/util.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// -------------------------
// SignUp Controller
// -------------------------
export const SignUp = async (req, res) => {
  try {
    const { fullName, email, password, bio } = req.body;

    if (!fullName || !email || !password || !bio) {
      return res.status(400).json({ success: false, message: "Missing details" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Account already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = await User.create({
      fullName,
      email,
      password: hashedPassword,
      bio,
    });

    // Generate token
    const token = generateToken(newUser._id);

    res.status(201).json({
      success: true,
      userData: newUser,
      token,
      message: "Account created successfully",
    });
  } catch (error) {
    console.error("Signup Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// -------------------------
// Login Controller
// -------------------------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Missing email or password" });
    }

    const userData = await User.findOne({ email });
    if (!userData) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    // Verify password
    const isPasswordCorrect = await bcrypt.compare(password, userData.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(userData._id);

    res.status(200).json({
      success: true,
      userData,
      token,
      message: "Logged in successfully",
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// -------------------------
// Check Authentication
// -------------------------
export const checkAuth = (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// -------------------------
// Update Profile (supports Base64 or multipart/form-data)
// -------------------------
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    let { fullName, bio, profilePic } = req.body;

    // If file uploaded via multipart/form-data
    if (req.file) {
      const upload = await cloudinary.uploader.upload(req.file.path);
      profilePic = upload.secure_url;
    }

    // If profilePic is base64 string (from frontend like React FileReader)
    else if (profilePic && profilePic.startsWith("data:image")) {
      const upload = await cloudinary.uploader.upload(profilePic);
      profilePic = upload.secure_url;
    }

    // Update user document
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...(fullName && { fullName }),
        ...(bio && { bio }),
        ...(profilePic && { profilePic }),
      },
      { new: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      user: updatedUser,
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
