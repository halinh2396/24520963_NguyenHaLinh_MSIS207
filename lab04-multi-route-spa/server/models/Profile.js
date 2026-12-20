import mongoose from 'mongoose'

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18 },
    major: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
)

const Profile =
  mongoose.models.Profile || mongoose.model('Profile', profileSchema)

export default Profile
