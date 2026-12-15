import { Suspense } from "react";
import GuestApp, { GuestAppWithNavigation } from "@/components/discover/guest-app";

export default function HomePage() {
  return (
    <Suspense fallback={<GuestApp playlistId={null} />}>
      <GuestAppWithNavigation />
    </Suspense>
  );
}
