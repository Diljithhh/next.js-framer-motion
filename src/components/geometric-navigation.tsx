"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

const sections = [
  { name: "Home", id: "home" },
  { name: "About", id: "about" },
  { name: "My stack", id: "stack" },
  { name: "Experience", id: "experience" },
]

export default function GeometricNavigation() {
  const pathname = usePathname()
  const [activeSection, setActiveSection] = useState("home")
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const isHome = pathname === "/"
  const isSocial = pathname === "/social"
  const blogPath = pathname === "/blog/ml" || pathname.startsWith("/blog/ml/") ? "/blog/ml" : "/blog"
  const isBlog = pathname === "/blog" || pathname.startsWith("/blog/")

  useEffect(() => {
    if (!isHome) return
    const updateSection = () => {
      const ids = [...sections.map(({ id }) => id), "contact"]
      let current = "home"
      for (const id of ids) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= 150) current = id
      }
      setActiveSection(current)
    }
    updateSection()
    window.addEventListener("scroll", updateSection, { passive: true })
    return () => window.removeEventListener("scroll", updateSection)
  }, [isHome])

  useEffect(() => {
    if (!menuOpen) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        menuButton.current?.focus()
      }
    }
    window.addEventListener("keydown", dismiss)
    return () => window.removeEventListener("keydown", dismiss)
  }, [menuOpen])

  const sectionHref = (id: string) => isHome ? `#${id}` : `/#${id}`
  const linkClass = (active: boolean) => cn(
    "rounded-full px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300",
    active ? "bg-white/[0.08] text-white" : "text-white/65 hover:bg-white/[0.04] hover:text-white"
  )

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex h-18 items-center justify-end gap-4 lg:justify-between px-4 sm:px-6">
          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {sections.map(({ name, id }) => (
              <Link key={id} href={sectionHref(id)} aria-current={isHome && activeSection === id ? "location" : undefined} className={linkClass(isHome && activeSection === id)}>{name}</Link>
            ))}
            <Link href={blogPath} aria-current={isBlog ? "page" : undefined} className={linkClass(isBlog)}>Blog</Link>
            <Link href="/social" aria-current={isSocial ? "page" : undefined} className={linkClass(isSocial)}>Social</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href={sectionHref("contact")} onClick={() => setMenuOpen(false)} className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-indigo-300/40 hover:bg-indigo-400/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300 sm:inline-flex">
              Let&apos;s talk <ArrowUpRight aria-hidden="true" className="size-4 text-rose-200" />
            </Link>
            <button ref={menuButton} type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(!menuOpen)} className="flex size-11 items-center justify-center rounded-xl border border-white/10 text-white/80 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-indigo-300 lg:hidden">
              {menuOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
            </button>
          </div>
        </div>

        <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!menuOpen} className="border-t border-white/10 p-3 lg:hidden">
          <div className="grid gap-1">
            {sections.map(({ name, id }) => (
              <Link key={id} href={sectionHref(id)} onClick={() => setMenuOpen(false)} aria-current={isHome && activeSection === id ? "location" : undefined} className={linkClass(isHome && activeSection === id)}>{name}</Link>
            ))}
            <Link href={blogPath} onClick={() => setMenuOpen(false)} aria-current={isBlog ? "page" : undefined} className={linkClass(isBlog)}>Blog</Link>
            <Link href="/social" onClick={() => setMenuOpen(false)} aria-current={isSocial ? "page" : undefined} className={linkClass(isSocial)}>Social</Link>
            <Link href={sectionHref("contact")} onClick={() => setMenuOpen(false)} className={linkClass(isHome && activeSection === "contact")}>Contact</Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
