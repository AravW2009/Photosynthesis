"use client";

import dynamic from "next/dynamic";

const PhotosynthesisExperience = dynamic(
  () => import("@/components/PhotosynthesisExperience"),
  { ssr: false, loading: () => null }
);

export default function PhotosynthesisApp() {
  return <PhotosynthesisExperience />;
}
