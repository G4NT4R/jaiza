import type { ReactNode } from "react";
import { LegalShell } from "./legal-ui";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return <LegalShell>{children}</LegalShell>;
}
