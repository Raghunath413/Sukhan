import mongoose from "mongoose";

const { Schema } = mongoose;

const statSchema = new Schema(
  {
    _id: {
      type: String,
      default: "GLOBAL_STATS",
    },
    poems: {
      total: { type: Number, default: 0 },
      byCategory: {
        type: Map,
        of: new Schema({
          name: String,
          count: Number
        }),
        default: {}
      }
    },
    poets: {
      type: Number,
      default: 0,
    },
    collections: {
      type: Number,
      default: 0,
    },
    users: {
      type: Number,
      default: 0,
    },
    books: {
      type: Number,
      default: 0,
    },
    poetOwners: {
      type: Number,
      default: 0,
    }
  },
  {
    timestamps: true,
    collection: "stats",
  }
);

// Prevent model overwrite in Next.js
const Stat = mongoose.models.stat || mongoose.model("stat", statSchema);

export default Stat;