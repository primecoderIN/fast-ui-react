import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App";
import { PlaygroundPage } from "./playground/PlaygroundPage";

export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

export function renderPlayground(): string {
  return renderToString(
    <StrictMode>
      <PlaygroundPage />
    </StrictMode>,
  );
}
