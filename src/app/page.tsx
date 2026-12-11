import { Suspense } from "react";
import { Simulator } from "./simulator";

export default function Page() {
  return (
    <>
      <main className="h-dvh w-full max-md:hidden">
        {/* The simulator renders only in the browser, where what's saved is. */}
        <Suspense>
          <Simulator />
        </Suspense>
      </main>
      {/* Phones aren't supported: the diagram and its controls need a wider screen. */}
      <div className="flex h-dvh flex-col items-center justify-center gap-2 p-8 text-center md:hidden">
        <h1 className="font-semibold text-balance text-neutral-900 dark:text-white">Open Spacetime on a computer</h1>
        <p className="max-w-xs text-pretty text-muted">It needs a wider screen than this one, such as a laptop or desktop.</p>
      </div>
    </>
  );
}
