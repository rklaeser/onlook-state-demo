import SampleButton from './SampleButton';
import SampleCard from './SampleCard';

export default function SampleLayout() {
  return (
    <div data-oid="oid-layout001" className="min-h-screen bg-gray-100 p-8">
      <div data-oid="oid-layout002" className="max-w-4xl mx-auto">
        <header data-oid="oid-layout003" className="mb-8">
          <h1 data-oid="oid-layout004" className="text-4xl font-bold text-gray-900 mb-2">
            Onlook State Management Demo
          </h1>
          <p data-oid="oid-layout005" className="text-gray-600">
            Click any element to select it, then modify styles in the inspector
          </p>
        </header>

        <main data-oid="oid-layout006" className="space-y-8">
          <section data-oid="oid-layout007" className="bg-white p-6 rounded-lg shadow">
            <h2 data-oid="oid-layout008" className="text-2xl font-semibold text-gray-800 mb-4">
              Interactive Components
            </h2>
            <div data-oid="oid-layout009" className="flex gap-4 items-center">
              <SampleButton />
              <span data-oid="oid-layout010" className="text-gray-500">
                Try changing the button color
              </span>
            </div>
          </section>

          <section data-oid="oid-layout011">
            <SampleCard />
          </section>

          <section data-oid="oid-layout012" className="bg-white p-6 rounded-lg shadow">
            <h3 data-oid="oid-layout013" className="text-xl font-medium text-gray-800 mb-3">
              How it works
            </h3>
            <ul data-oid="oid-layout014" className="list-disc list-inside space-y-2 text-gray-700">
              <li data-oid="oid-layout015">Each element has a unique OID (Onlook ID)</li>
              <li data-oid="oid-layout016">Visual changes create actions in the action manager</li>
              <li data-oid="oid-layout017">Actions are transformed into AST modifications</li>
              <li data-oid="oid-layout018">Code is regenerated and displayed in real-time</li>
              <li data-oid="oid-layout019">Undo/redo maintains full history</li>
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}
