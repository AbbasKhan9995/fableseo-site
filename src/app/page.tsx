import type { Metadata } from "next";
import { OrbitStagePage } from "@/components/orbit/OrbitStagePage";

export const metadata: Metadata = {
  title: "FableSEO — Search growth, told in plain English",
  description:
    "FableSEO turns search data into one living scene: keyword clusters in orbit, crawl health as a tightening ring and content velocity as a growing trail.",
};

export default function HomePage() {
  return <OrbitStagePage />;
}
