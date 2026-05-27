"use client";

import { Zap } from "lucide-react";
import { authClient } from "~/lib/auth-client";

export default function Upgrade() {
  const upgrade = async () => {
    await authClient.checkout({
      products: [
        "1afff606-033a-4e6e-b5a4-a5ab57ceec96",
        "74577ed0-3226-490b-9fc0-1b70a2dbbdef",
        "c0650732-744d-4f7b-a1f3-06a531dc7f31",
      ],
    });
  };

  return (
    <button
      id="upgrade-btn"
      onClick={upgrade}
      className="flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm transition-all duration-150 hover:opacity-90 active:scale-95"
    >
      <Zap className="h-3 w-3" />
      Upgrade
    </button>
  );
}
