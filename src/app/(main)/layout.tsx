import { BottomNavigation } from "@/components/BottomNavigation";

export default function MainLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen pb-20">
            <main className="max-w-md mx-auto min-h-screen relative">
                {children}
            </main>
            <BottomNavigation />
        </div>
    );
}
