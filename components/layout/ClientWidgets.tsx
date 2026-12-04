"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const FloatingPlayer = dynamic(() => import("@/components/music/FloatingPlayer"), { ssr: false });
const WebPet = dynamic(() => import("@/components/pet/WebPet"), { ssr: false });
const Toolbox = dynamic(() => import("@/components/widgets/Toolbox"), { ssr: false });
const GamesPanel = dynamic(() => import("@/components/widgets/GamesPanel"), { ssr: false });

export default function ClientWidgets() {
  const pathname = usePathname();
  if (pathname.startsWith("/garden")) return null;

  return (
    <>
      <FloatingPlayer />
      <WebPet />
      <Toolbox />
      <GamesPanel />
    </>
  );
}
