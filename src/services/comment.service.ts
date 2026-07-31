import { API } from "@/lib/api";

/* ============================
   TYPES
============================ */

export interface CommentUser {
  _id: string;
  name: string;
  avatar?: string;
}

export interface Comment {
  _id: string;
  poem: string;
  user: CommentUser;
  content: string;
  parentComment: string | null;
  replies: Comment[];
  createdAt: string;
}

export interface CommentsResponse {
  comments: Comment[];
  message?: string;
}

/* ============================
   COMMENT APIs
============================ */

// GET COMMENTS
export const fetchPoemComments = async (poemId: string, page = 1, limit = 20): Promise<Comment[]> => {
  try {
    const res = await API.get<CommentsResponse>(`/comments/${poemId}?page=${page}&limit=${limit}`);
    return res.data?.comments || [];
  } catch (error) {
    console.error("Fetch comments error:", error);
    return [];
  }
};

// POST COMMENT / REPLY
export const postComment = async (payload: {
  poemId: string;
  content: string;
  parentComment?: string | null;
}) => {
  try {
    const res = await API.post("/comments", payload);
    return res.data;
  } catch (error) {
    console.error("Post comment error:", error);
    throw error;
  }
};

// DELETE COMMENT
export const deleteComment = async (commentId: string) => {
  try {
    const res = await API.delete(`/comments/${commentId}`);
    return res.data;
  } catch (error) {
    console.error("Delete comment error:", error);
    throw error;
  }
};

// UPDATE COMMENT
export const updateComment = async (commentId: string, content: string) => {
  try {
    const res = await API.patch(`/comments/${commentId}`, { content });
    return res.data;
  } catch (error) {
    console.error("Update comment error:", error);
    throw error;
  }
};