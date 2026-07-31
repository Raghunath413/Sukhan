import mongoose from "mongoose";

const { Schema } = mongoose;

const poetOwnershipRequestSchema = new Schema(
  {
    poet: {
      type: Schema.Types.ObjectId,
      ref: "poet",
      required: true,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    // User provided data
    claimantName: {
      type: String,
      required: true,
      trim: true,
    },

    claimantEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "revoked"],
      default: "pending",
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },

    reviewedAt: Date,
  },
  {
    timestamps: true,
    collection: "poetownershiprequests",
  }
);

// ek user ek poet ke liye sirf ek active request
poetOwnershipRequestSchema.index(
  { poet: 1, user: 1 },
  { unique: true }
);

// Prevent model overwrite in Next.js
const PoetOwnershipRequest =
  mongoose.models.poetOwnershipRequest ||
  mongoose.model("poetOwnershipRequest", poetOwnershipRequestSchema);

export default PoetOwnershipRequest;