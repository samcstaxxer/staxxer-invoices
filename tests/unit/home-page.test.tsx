import { render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes } from "react";
import Home from "@/app/page";

vi.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a {...props}>{children}</a>
  ),
}));

describe("Home landing page", () => {
  it("renders the primary call to action", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", {
        name: /invoice extraction workflow/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("link", { name: /sign in to continue/i }),
    ).toBeInTheDocument();
  });
});
