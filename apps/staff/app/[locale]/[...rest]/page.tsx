import { notFound } from "next/navigation";

/** Any address no route matches shows the localized not-found page ([locale]/not-found.tsx). */
export default function CatchAll() {
  notFound();
}
