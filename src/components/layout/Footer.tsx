"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface FooterProps {
    isCollapsed?: boolean;
}

export default function Footer({ isCollapsed = false }: FooterProps) {
    const currentYear = new Date().getFullYear();

    return (
        <footer
            className={cn(
                "py-4 transition-all duration-300 border-t border-gray-100 bg-gray-50",
                isCollapsed ? "ml-[68px]" : "ml-60"
            )}
        >
            <div className="px-4">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
                    <small className="text-gray-500">
                        Copyright © PT. Smart Creative Technology {currentYear}. All rights reserved.
                    </small>
                    <div className="flex items-center gap-2">
                        <Link
                            href="/terms"
                            className="text-sm text-primary hover:underline"
                        >
                            Syarat & Ketentuan
                        </Link>
                        <span className="text-gray-300">|</span>
                        <Link
                            href="/privacy"
                            className="text-sm text-primary hover:underline"
                        >
                            Kebijakan Privasi
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
