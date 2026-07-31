"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { loadUser } from "@/redux/slices/authSlice";
import type { AppDispatch } from "@/redux/store";

export default function AuthProvider() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(loadUser());
  }, [dispatch]);

  return null;
}