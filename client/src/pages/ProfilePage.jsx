import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import assets from "../assets/assets";
import { AuthContext } from "../../context/AuthContext";
import toast from "react-hot-toast";

const ProfilePage = () => {
  const { authUser, updateProfile } = useContext(AuthContext);
  const [selectedImg, setSelectedImg] = useState(null);
  const [preview, setPreview] = useState(assets.avatar_icon);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (authUser) {
      setName(authUser.fullName || "");
      setBio(authUser.bio || "");
      setPreview(authUser.profilePic || assets.avatar_icon);
    }
  }, [authUser]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedImg(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("fullName", name);
      formData.append("bio", bio);
      if (selectedImg) formData.append("profilePic", selectedImg);

      const updatedUser = await updateProfile(formData, true); // send formData

      if (updatedUser) {
        toast.success("Profile updated successfully ✅");
        setSelectedImg(null);
        setPreview(updatedUser.profilePic || preview);
      } else {
        toast.error("Failed to update profile");
      }
      navigate("/");
    } catch (error) {
      console.error("Profile update failed:", error);
      toast.error("Failed to update profile ❌");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-no-repeat flex items-center justify-center">
      <div className="w-5/6 max-w-2xl backdrop-blur-2xl text-gray-300 border-2 border-gray-600 flex items-center justify-between max-sm:flex-col-reverse rounded-lg p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
          <h3 className="text-lg font-semibold">Profile Details</h3>

          <label htmlFor="avatar" className="flex items-center gap-3 cursor-pointer">
            <input type="file" id="avatar" accept="image/*" hidden onChange={handleFileChange} />
            <img src={assets.avatar_icon} alt="avatar" className="w-12 h-12 rounded-full object-cover" />
            <span>Upload profile image</span>
          </label>

          <input
            type="text"
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          <textarea
            required
            placeholder="Write profile bio"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-md disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </form>

        <img
          src={assets.avatar_icon}
          alt="Profile preview"
          className="max-w-44 aspect-square rounded-full mx-10 max-sm:mt-10 object-cover"
        />
      </div>
    </div>
  );
};

export default ProfilePage;
