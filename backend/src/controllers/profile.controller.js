import mongoose from "mongoose";
import { syncStreamUser } from "../lib/stream.js";
import ProfilePhoto from "../models/ProfilePhoto.js";
import User from "../models/User.js";

const MAX_LENGTHS = { fullName: 60, bio: 300, location: 80, nativeLanguage: 40, learningLanguage: 40 };
const MAX_PHOTO_BYTES = 70 * 1024; // the browser sends a small square, see frontend/src/lib/photo.js

export async function updateMyProfile(req, res) {
  try {
    const profile = {};

    for (const [field, maxLength] of Object.entries(MAX_LENGTHS)) {
      const value = req.body[field];
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({ message: "All fields are required", missingFields: [field] });
      }
      if (value.trim().length > maxLength) {
        return res.status(400).json({ message: `Please keep it under ${maxLength} characters`, invalidField: field });
      }
      profile[field] = value.trim();
    }

    if (profile.nativeLanguage === profile.learningLanguage) {
      return res.status(400).json({
        message: "Choose a learning language that is different from your native one",
        invalidField: "learningLanguage",
      });
    }

    const user = await User.findByIdAndUpdate(req.user._id, profile, { new: true });
    await syncStreamUser(user);

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error in updateMyProfile controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function uploadMyPhoto(req, res) {
  try {
    const [, base64] = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(req.body.image) || [];
    const data = Buffer.from(base64 || "", "base64");
    const isJpeg = data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));

    if (!isJpeg || data.length > MAX_PHOTO_BYTES) {
      return res.status(400).json({ message: "That picture could not be used. Please try another one." });
    }

    const userId = req.user._id;
    await ProfilePhoto.findOneAndUpdate({ user: userId }, { data }, { upsert: true });

    // the version makes a new picture a new address, so the old one can be cached for good
    const profilePic = `/api/users/${userId}/photo?v=${Date.now()}`;
    const user = await User.findByIdAndUpdate(userId, { profilePic }, { new: true });
    await syncStreamUser(user);

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error in uploadMyPhoto controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function removeMyPhoto(req, res) {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { profilePic: "" }, { new: true });
    await ProfilePhoto.deleteOne({ user: req.user._id });
    await syncStreamUser(user);

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error in removeMyPhoto controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

export async function getPhoto(req, res) {
  try {
    const photo =
      mongoose.isValidObjectId(req.params.id) && (await ProfilePhoto.findOne({ user: req.params.id }));
    if (!photo) return res.status(404).json({ message: "Photo not found" });

    res.set({
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    res.send(photo.data);
  } catch (error) {
    console.error("Error in getPhoto controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
