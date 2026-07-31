import Comment from '@/backend/models/comment';
import Poem from '@/backend/models/poem';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';


// ================= GET COMMENTS =================
export const getPoemComments = async (request, { params }) => {
  try {
    await connectDB();

    const poemId = params.id;

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      poem: poemId,
      parentComment: null
    })
      .populate("user", "name avatar")
      .populate({
        path: "replies",
        populate: { path: "user", select: "name avatar" }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json({ comments }, { status: 200 });

  } catch (error) {
    console.error("Get comments error:", error);
    return NextResponse.json({ message: "Failed to fetch comments" }, { status: 500 });
  }
};


// ================= POST COMMENT =================
export const postComment = async (request) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { poemId, content, parentComment } = await request.json();

    if (!poemId || !content?.trim()) {
      return NextResponse.json({
        message: "Poem and comment content are required"
      }, { status: 400 });
    }

    const poem = await Poem.findById(poemId);
    if (!poem) {
      return NextResponse.json({ message: "Poem not found" }, { status: 404 });
    }

    let finalParent = null;

    if (parentComment) {
      const parent = await Comment.findById(parentComment).select("parentComment");

      if (!parent) {
        return NextResponse.json({ message: "Parent comment not found" }, { status: 404 });
      }

      finalParent = parent.parentComment || parent._id;
    }

    const comment = await Comment.create({
      poem: poemId,
      user: userId,
      content: content.trim(),
      parentComment: finalParent
    });

    if (!finalParent) {
      await Poem.findByIdAndUpdate(poemId, {
        $inc: { commentCount: 1 }
      });
    }

    const populated = await Comment.findById(comment._id)
      .populate("user", "name avatar");

    return NextResponse.json({
      comment: populated,
      message: finalParent ? "Reply added" : "Comment posted"
    }, { status: 201 });

  } catch (error) {
    console.error("Post comment error:", error);
    return NextResponse.json({ message: "Failed to post comment" }, { status: 500 });
  }
};


// ================= DELETE COMMENT =================
export const deleteComment = async (request, { params }) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    const commentId = params.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return NextResponse.json({ message: "Comment not found" }, { status: 404 });
    }

    const isOwner = comment.user.toString() === userId;
    const isAdmin = userRole === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({
        message: "Not allowed to delete"
      }, { status: 403 });
    }

    const repliesCount = await Comment.countDocuments({ parentComment: comment._id });
    await Comment.deleteMany({ parentComment: comment._id });
    await Comment.deleteOne({ _id: comment._id });

    if (!comment.parentComment) {
      await Poem.findByIdAndUpdate(comment.poem, {
        $inc: { commentCount: (-1 + repliesCount) }
      });
    }

    return NextResponse.json({
      message: "Deleted successfully"
    }, { status: 200 });

  } catch (error) {
    console.error("Delete comment error:", error);
    return NextResponse.json({ message: "Delete failed" }, { status: 500 });
  }
};


// ================= UPDATE COMMENT =================
export const updateComment = async (request, { params }) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    const commentId = params.id;
    const { content } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json({ message: "Content required" }, { status: 400 });
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return NextResponse.json({ message: "Comment not found" }, { status: 404 });
    }

    const isOwner = comment.user.toString() === userId;
    const isAdmin = userRole === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Not allowed" }, { status: 403 });
    }

    comment.content = content.trim();
    await comment.save();

    const updated = await Comment.findById(comment._id)
      .populate("user", "name avatar");

    return NextResponse.json({
      comment: updated
    }, { status: 200 });

  } catch (error) {
    console.error("Update comment error:", error);
    return NextResponse.json({ message: "Update failed" }, { status: 500 });
  }
};