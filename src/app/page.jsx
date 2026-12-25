"use client";

import { useEffect } from "react";
import { startApp } from "@/lib/app";
import markup from "./markup";

export default function Home() {
  useEffect(startApp, []);
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />;
}
