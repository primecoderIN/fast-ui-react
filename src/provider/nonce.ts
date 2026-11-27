"use client";
import { createContext, useContext } from "react";

/**
 * The page's Content-Security-Policy nonce, as given to DesignSystemProvider. A component that makes a <style> or
 * <script> tag of its own (the rich text editor's base styles) reads it here, so a strict policy allows that tag too.
 */
export const NonceContext = createContext<string | undefined>(undefined);

/** The nonce DesignSystemProvider was given, or undefined outside one or without one. */
export const useNonce = (): string | undefined => useContext(NonceContext);
