import "@testing-library/jest-dom/vitest";

// Mock scrollIntoView in jsdom
if (typeof Element !== "undefined" && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
