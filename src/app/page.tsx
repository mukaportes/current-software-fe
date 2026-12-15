import { AccountHome } from "./account-home";

/** The page a customer lands on after signing in. */
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-8 sm:py-10">
      <AccountHome />
    </main>
  );
}
