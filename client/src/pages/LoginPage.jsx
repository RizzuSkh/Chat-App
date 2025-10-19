import React, { useState, useContext } from "react";
import assets from "../assets/assets";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";

const LoginPage = () => {
  // use "signup" or "login" values (lowercase) to match backend endpoints
  const [mode, setMode] = useState("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");

  const { login } = useContext(AuthContext);

  const onSubmitHandler = (event) => {
    event.preventDefault();

    if (mode === "signup") {
      if (!fullName || !email || !password || !bio) {
        toast.error("Please fill all required fields for signup");
        return;
      }
      login("signup", { fullName, email, password, bio });
    } else {
      if (!email || !password) {
        toast.error("Please fill email and password");
        return;
      }
      login("login", { email, password });
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl">
      <img src={assets.logo_big} alt="Logo" className="w-[min(30vw,250px)]" />

      <form onSubmit={onSubmitHandler} className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg">
        <h2 className="font-medium text-2xl flex justify-between items-center">{mode === "signup" ? "Sign up" : "Login"}</h2>

        {mode === "signup" && (
          <>
            <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="p-2 border border-gray-500 rounded-md focus:outline-none" />
            <input type="text" placeholder="Short Bio" value={bio} onChange={(e) => setBio(e.target.value)} className="p-2 border border-gray-500 rounded-md focus:outline-none" />
          </>
        )}

        <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500" />

        <button type="submit" className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer">
          {mode === "signup" ? "Create Account" : "Login Now"}
        </button>

        <div className="flex flex-col gap-2 text-sm text-gray-600">
          {mode === "signup" ? (
            <p>
              Already have an account?{" "}
              <span onClick={() => setMode("login")} className="font-medium text-violet-500 cursor-pointer">
                Login here
              </span>
            </p>
          ) : (
            <p>
              Don't have an account?{" "}
              <span onClick={() => setMode("signup")} className="font-medium text-violet-500 cursor-pointer">
                Sign up here
              </span>
            </p>
          )}
        </div>
      </form>
    </div>
  );
};

export default LoginPage;
