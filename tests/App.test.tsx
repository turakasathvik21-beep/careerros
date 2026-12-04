import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import App from "../src/App";

describe("CareerOS Application UI & Accessibility", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens directly without login and displays Aarav's Class 10 journey", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /Aarav Sharma’s Career Companion/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Skip to main content/i)).toBeInTheDocument();
  });

  it("switches between Class 10 and B.Tech student journeys", () => {
    render(<App />);
    const switcher = screen.getByRole("group", { name: /Switch student journey/i });
    const ananyaBtn = within(switcher).getByRole("button", { name: /Ananya Reddy/i });
    fireEvent.click(ananyaBtn);

    expect(
      screen.getByRole("heading", { name: /Ananya Reddy’s Career Companion/i })
    ).toBeInTheDocument();
  });

  it("toggles weekly action tasks with accessible checkbox state", () => {
    render(<App />);
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);

    const firstUnchecked = checkboxes.find(
      (cb) => cb.getAttribute("aria-checked") === "false"
    );
    expect(firstUnchecked).toBeDefined();
    if (firstUnchecked) {
      fireEvent.click(firstUnchecked);
      expect(firstUnchecked).toHaveAttribute("aria-checked", "true");
    }
  });

  it("navigates across Discover, Roadmap & Skills, and Build & Opportunities", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Discover Path/i }));
    expect(
      screen.getByRole("heading", { name: /Stream & Career Discovery Compass/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Roadmap & Skills/i }));
    expect(
      screen.getByRole("heading", { name: /Step-by-Step Path to/i })
    ).toBeInTheDocument();

    // Cycle a skill readiness state
    const skillBtn = screen.getByRole("button", {
      name: /Change readiness for Python Foundations/i,
    });
    expect(skillBtn).toHaveTextContent("Building");
    fireEvent.click(skillBtn);
    expect(skillBtn).toHaveTextContent("Job-Ready");

    fireEvent.click(screen.getByRole("button", { name: /Build & Opportunities/i }));
    expect(
      screen.getByRole("heading", { name: /Projects, Opportunities & Career Identity/i })
    ).toBeInTheDocument();

    // Filter opportunities to Scholarships
    const filterGroup = screen.getByRole("group", {
      name: /Filter opportunities by category/i,
    });
    fireEvent.click(within(filterGroup).getByRole("button", { name: "Scholarship" }));
    expect(screen.getByText(/INSPIRE Scholarship/i)).toBeInTheDocument();
  });

  it("opens Career Agent dialog and closes on Escape key", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^Career Agent$/i }));
    const dialog = screen.getByRole("dialog", { name: /Career Agent for Aarav Sharma/i });
    expect(dialog).toHaveAttribute("aria-modal", "true");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
