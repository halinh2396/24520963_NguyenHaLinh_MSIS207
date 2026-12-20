import mongoose from 'mongoose'

const swipeSchema = new mongoose.Schema(
  {
    profileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    player: {
      type: String,
      required: true,
      default: 'Nguyen Ha Linh (24520963)',
    },
    action: {
      type: String,
      enum: ['LIKE', 'PASS', 'SUPERLIKE'],
      required: true,
    },
    scoreDelta: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
)

const Swipe = mongoose.models.Swipe || mongoose.model('Swipe', swipeSchema)

export default Swipe
