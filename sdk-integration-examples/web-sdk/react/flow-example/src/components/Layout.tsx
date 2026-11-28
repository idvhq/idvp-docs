import type { ReactNode } from "react";

type LayoutProps = {
  children: ReactNode;
  // The main action, kept at the bottom of the screen.
  action?: ReactNode;
};

export function Layout({ children, action }: LayoutProps) {
  return (
    <div className="page">
      <header className="page-header">
        <img
          className="logo"
          src="/lexisnexis-idverse-logo.svg"
          alt="LexisNexis IDVerse"
        />
      </header>
      <main className="page-content">{children}</main>
      {action && <footer className="page-action">{action}</footer>}
    </div>
  );
}
