export const metadata = {
  title: 'Search | Banana Trading & Co',
  description: 'Find players and zones.',
};

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <div className="container-custom py-12">
        <h1 className="heading-lg text-[var(--foreground)] mb-2">
          Search
        </h1>
        <p className="text-[var(--muted)]">
          Player and zone search coming in Phase 2.
        </p>
      </div>
    </div>
  );
}
