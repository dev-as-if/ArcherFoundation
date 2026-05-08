import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import HomePage from "./HomePage";

test("renders homepage headline", () => {
  render(
    <BrowserRouter>
      <HomePage />
    </BrowserRouter>
  );
  expect(screen.getByText(/Build Industry-Ready Tech Skills/i)).toBeInTheDocument();
});
