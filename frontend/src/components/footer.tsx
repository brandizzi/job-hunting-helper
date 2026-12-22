export function Footer({ sourceUrl }: { sourceUrl: string }) {
  return (
    <footer className="container border-top py-3 text-body-secondary">
      <a href={sourceUrl}>Source code</a> (AGPL 3 or later)
    </footer>
  );
}
