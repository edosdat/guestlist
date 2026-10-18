import { MusiciansNav } from "@/components/layout/MusiciansNav";

export default function MusiciansLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col pt-20 md:pt-24">
      <MusiciansNav />
      {children}
    </div>
  );
}
