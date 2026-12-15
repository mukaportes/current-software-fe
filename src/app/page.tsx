import { AccountHome } from "./account-home";

/** The page a customer lands on after signing in. */
export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6 sm:p-10">
      <AccountHome />
    </main>
  );
}
