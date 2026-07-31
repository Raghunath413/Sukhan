"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, MessageSquare, Trash2, Edit3, X, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { 
  fetchPoemComments, 
  postComment, 
  deleteComment, 
  updateComment, // Service import
  Comment 
} from "@/services/comment.service";
import ConfirmModal from "./ConfirmModal";

interface Props {
  poemId: string;
  userId?: string;
  userRole?: string;
}

export default function CommentSection({ poemId, userId, userRole }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Edit States
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // Delete States
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);

  useEffect(() => {
    const loadComments = async () => {
      const data = await fetchPoemComments(poemId);
      setComments(data);
    };
    loadComments();
  }, [poemId]);

  // Handle Post
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return toast.error("Please login to comment");
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await postComment({ poemId, content: content.trim() });
      setComments((prev) => [response.comment, ...prev]);
      setContent("");
      toast.success("Comment post ho gaya!");
    } catch (err) {
      toast.error("Naya comment post nahi ho saka");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Update
  const handleUpdate = async (id: string) => {
    if (!editContent.trim()) return toast.error("Content cannot be empty");
    
    setIsUpdating(true);
    try {
      const response = await updateComment(id, editContent.trim());
      setComments((prev) => 
        prev.map((c) => (c._id === id ? response.comment : c))
      );
      setEditingId(null);
      toast.success("Comment update ho gaya!");
    } catch (err) {
      toast.error("Update fail ho gaya");
    } finally {
      setIsUpdating(false);
    }
  };

  const confirmDelete = async () => {
    if (!commentToDelete) return;
    setDeletingId(commentToDelete);
    try {
      await deleteComment(commentToDelete);
      setComments((prev) => prev.filter((c) => c._id !== commentToDelete));
      toast.success("Comment deleted");
    } catch (err) {
      toast.error("Delete nahi ho saka");
    } finally {
      setDeletingId(null);
      setCommentToDelete(null);
    }
  };

  return (
    <div className="mt-20 border-t border-slate-800/50 pt-16 max-w-3xl mx-auto px-4">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2 bg-emerald-500/10 rounded-lg">
          <MessageSquare className="text-emerald-500" size={24} />
        </div>
        <h3 className="text-2xl font-serif text-white italic">Guftagu</h3>
      </div>

      {/* Input Box for New Comment */}
      <form onSubmit={handleSend} className="group relative mb-16">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Apni raye likhein..."
          className="w-full bg-slate-900/40 border border-slate-800 rounded-3xl p-6 pr-20 text-slate-200 focus:outline-none focus:border-emerald-500/50 transition-all min-h-[120px] resize-none backdrop-blur-sm"
        />
        <button
          type="submit"
          disabled={isSubmitting || !content.trim()}
          className="absolute bottom-4 right-4 p-4 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-400 disabled:opacity-50 transition-all shadow-xl shadow-emerald-500/20"
        >
          {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </form>

      {/* Comments List */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {comments.map((comment) => {
            const isOwner = userId === comment.user?._id;
            const isAdmin = userRole === "admin";
            const isEditing = editingId === comment._id;

            return (
              <motion.div
                key={comment._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, filter: "blur(8px)" }}
                className="group relative p-6 bg-slate-900/20 border border-slate-800/40 rounded-[2rem] hover:border-slate-700/60 transition-colors"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-emerald-500 font-bold border border-slate-700 uppercase">
                      {comment.user?.name?.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-200">{comment.user?.name}</h4>
                      <p className="text-[10px] text-slate-500 font-bold">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Actions: Edit & Delete */}
                  {(isOwner || isAdmin) && !isEditing && (
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditContent(comment.content);
                        }}
                        className="p-2 text-slate-500 hover:text-emerald-400 hover:bg-emerald-400/10 rounded-xl transition-all"
                        title="Edit"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        onClick={() => setCommentToDelete(comment._id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Content Area */}
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full bg-slate-950 border border-emerald-500/30 rounded-2xl p-4 text-slate-200 focus:outline-none focus:border-emerald-500 min-h-[100px] resize-none"
                      autoFocus
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpdate(comment._id)}
                        disabled={isUpdating}
                        className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {isUpdating ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                        Save Changes
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-400 leading-relaxed pl-1">
                    {comment.content}
                  </p>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {commentToDelete && (
          <ConfirmModal
            title="Delete Comment?"
            message="Kya aap waqai is comment ko mita dena chahte hain?"
            confirmText="Yes, Delete"
            cancelText="No"
            variant="error"
            loading={!!deletingId}
            onConfirm={confirmDelete}
            onCancel={() => setCommentToDelete(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}