import { Footer } from "@/components/home/Footer";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <>
            {children}

            <Footer />
        </>
    );
}
