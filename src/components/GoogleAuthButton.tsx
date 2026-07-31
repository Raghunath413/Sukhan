"use client";

import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { googleAuth } from "@/redux/slices/authSlice";
import type { AppDispatch } from "@/redux/store";

export default function GoogleAuthButton({
  text = "Continue with Google",
}: {
  text?: string;
}) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  return (
    <div className="mt-4">
      <div className="divider text-sm text-base-content/60">or continue with</div>

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={(res) => {
            if (!res.credential) return;

            dispatch(googleAuth(res.credential))
              .unwrap()
              .then(() => {
                router.push("/");
              })
              .catch((err: any) => {
                console.error("Google login failed:", err);
              });
          }}
          onError={() => {
            console.log("Google login failed");
          }}
          theme="outline"
          shape="pill"
          text="continue_with"
        />
      </div>
    </div>
  );
}