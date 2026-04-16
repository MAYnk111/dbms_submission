import { createFileRoute } from "@tanstack/react-router";
import { HeroSection } from "@/components/HeroSection";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NeonMart — The Future of Tech Shopping" },
      { name: "description", content: "Discover premium tech products from independent sellers. A marketplace designed for the next generation." },
      { property: "og:title", content: "NeonMart — The Future of Tech Shopping" },
      { property: "og:description", content: "Premium tech marketplace with modern design." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <HeroSection />
      <Footer />
    </>
  );
}
