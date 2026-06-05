"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { SITE_TITLE } from "@/data/photosynthesisSections";

const PhotosynthesisExperience = dynamic(
  () => import("@/components/PhotosynthesisExperience"),
  { ssr: false, loading: () => null }
);

export default function PhotosynthesisApp() {
  useEffect(() => {
    document.title = SITE_TITLE;
  }, []);

  return <PhotosynthesisExperience />;
}
