import { Cluster, Container } from "@puranderdua/ui";
import { HeaderNavLink } from "@/components/header-nav-link";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { siteName } from "@/lib/site";

const items = [
  { href: "/build", label: "Build" },
  { href: "/components", label: "Components" },
  { href: "/about", label: "About" },
] as const;

// A Server Component (R30): only the links' `aria-current` and the theme
// switcher run in the browser.
export const SiteHeader = () => (
  <header className="border-b border-ds-border py-ds-gap-md">
    <Container size="lg">
      <Cluster justify="between" gap="lg">
        <Cluster gap="lg">
          <HeaderNavLink href="/">{siteName}</HeaderNavLink>
          <nav aria-label="Main">
            <Cluster as="ul" gap="lg">
              {items.map(({ href, label }) => (
                <li key={href}>
                  <HeaderNavLink href={href}>{label}</HeaderNavLink>
                </li>
              ))}
            </Cluster>
          </nav>
        </Cluster>
        <ThemeSwitcher />
      </Cluster>
    </Container>
  </header>
);
