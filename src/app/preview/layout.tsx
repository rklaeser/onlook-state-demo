import Script from 'next/script';

export default function PreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Inject preload script for iframe communication */}
      <Script
        src="/preload.js"
        strategy="beforeInteractive"
      />
      {children}
    </>
  );
}
