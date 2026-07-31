import mongoose from "mongoose";

const { Schema } = mongoose;

const poemSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    content: {
      hindi: {
        type: String,
        required: [true, "Hindi content is required"],
      },
      roman: {
        type: String,
        required: [true, "Roman content is required"],
      },
    },
    poet: {
      type: Schema.Types.ObjectId,
      ref: "poet",
      required: [true, "Poet reference is required"],
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "category",
      required: [true, "Category reference is required"],
    },
    audioUrl:{
      type: String,
    },
    hasAudio:{
      type: Boolean,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    likes: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: "poems",
  }
);

// Index for better search performance
poemSchema.index({
  title: "text",
  "content.hindi": "text",
  "content.roman": "text",
});

poemSchema.index({ title: 1 }, { unique: true });
const Poem = mongoose.models.poem || mongoose.model("poem", poemSchema);

export default Poem;