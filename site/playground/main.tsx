import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "../site.css";
import { PlaygroundPage } from "./PlaygroundPage";

const root = document.getElementById("root");
if (root) {
  const tree = (
    <StrictMode>
      <PlaygroundPage />
    </StrictMode>
  );
  if (root.firstElementChild !== null) {
    hydrateRoot(root, tree);
  } else {
    createRoot(root).render(tree);
  }
}
