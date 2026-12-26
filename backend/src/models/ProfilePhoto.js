import mongoose from "mongoose";

// Apart from User, because every signed-in request loads the user and must not carry the picture along.
const profilePhotoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    data: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const ProfilePhoto = mongoose.model("ProfilePhoto", profilePhotoSchema);

export default ProfilePhoto;
