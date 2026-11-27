export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" escapen, damit der Inhalt das <script>-Tag nicht vorzeitig schließen kann.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
