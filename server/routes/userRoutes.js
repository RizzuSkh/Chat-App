import express from "express";
import { checkAuth, login, SignUp, updateProfile } from "../controllers/UserController.js";
import { protectRoute } from "../middleware/auth.js";

const userRouter = express.Router();

// Use lowercase paths to match frontend requests
userRouter.post("/signup", SignUp);               // frontend calls /api/auth/signup
userRouter.post("/login", login);                // frontend calls /api/auth/login
userRouter.put("/update-profile", protectRoute, updateProfile); // protected
userRouter.get("/check-auth", protectRoute, checkAuth);          // frontend calls /api/auth/check-auth

export default userRouter;
