"use client";

import dynamic from "next/dynamic";

const AuthView = dynamic(() => import("./view").then((mod) => mod.AuthView), {
  ssr: false,
});

export function AuthViewWrapper({ pathname }: { pathname: string }) {
  return <AuthView pathname={pathname} />;
}

