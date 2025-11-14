export default function SampleCard() {
  return (
    <div data-oid="oid-card001" className="max-w-sm rounded-lg overflow-hidden shadow-lg bg-white">
      <div data-oid="oid-card002" className="px-6 py-4">
        <h2 data-oid="oid-card003" className="font-bold text-xl mb-2 text-gray-800">
          Card Title
        </h2>
        <p data-oid="oid-card004" className="text-gray-700 text-base">
          This is a sample card component demonstrating Onlook&apos;s visual-to-code translation.
        </p>
      </div>
      <div data-oid="oid-card005" className="px-6 pt-4 pb-2">
        <span data-oid="oid-card006" className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
          #demo
        </span>
        <span data-oid="oid-card007" className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
          #onlook
        </span>
      </div>
    </div>
  );
}
