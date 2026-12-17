import { CatalogSection } from "@/components/catalog/CatalogSection";
import { LooksSection } from "@/components/catalog/LooksSection";
import { ProductModal } from "@/components/catalog/ProductModal";
import { CartDrawer } from "@/components/checkout/CartDrawer";
import { BottomNav } from "@/components/layout/BottomNav";
import { BranchesSection } from "@/components/layout/BranchesSection";
import { BranchPicker } from "@/components/layout/BranchPicker";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Hero } from "@/components/layout/Hero";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <CatalogSection />
        <LooksSection />
        <BranchesSection />
      </main>
      <Footer />
      <BottomNav />
      <ProductModal />
      <CartDrawer />
      <BranchPicker />
    </>
  );
}
