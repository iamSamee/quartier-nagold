import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isAuthenticated } from "@/cms/auth";
import { readContentFile } from "@/cms/store";
import { Editor } from "./Editor";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="cms-loading">Editor wird geladen …</div>}>
      <EditorGate />
    </Suspense>
  );
}

/** Liest das Session-Cookie - deshalb hinter Suspense (Cache Components). */
async function EditorGate() {
  if (!(await isAuthenticated())) redirect("/admin/login");
  return <Editor initial={await readContentFile()} />;
}
