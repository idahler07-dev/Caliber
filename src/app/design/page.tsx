import type { Metadata } from "next";
import { DesignBoard } from "./board";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

export default function DesignPage() {
  return <DesignBoard />;
}
