# Onlook State Management Demo

A Next.js demo project showcasing Onlook's core visual-to-code translation mechanism.

## Features Demonstrated

- **OID Bidirectional Mapping**: Unique IDs link DOM elements to source code locations
- **Visual-to-Code Translation**: Click elements, change styles, see code update in real-time
- **AST Transformation**: Babel-powered JSX parsing and modification
- **Action/Undo System**: Full history management with undo/redo

## Architecture

```
Visual Editor → Action Manager → Code Store → AST Transform → Code Generation
                     ↓
                 History Stack (Undo/Redo)
```

## Project Structure

```
src/
├── lib/
│   ├── oid/           # OID injection and tracking
│   ├── ast/           # AST parsing, transformation, code generation
│   ├── stores/        # MobX stores (EditorStore, CodeStore)
│   └── actions/       # Action system with undo/redo
├── components/
│   ├── demo/          # Editable sample components
│   └── editor/        # Visual editor UI (Canvas, Inspector, CodeViewer)
├── app/
│   ├── page.tsx       # Main editor page
│   └── preview/       # Iframe preview route
└── public/
    └── preload.js     # Iframe communication script
```

## How It Works

### 0. Iframe Architecture (NEW!)
The demo now uses iframe isolation to match real Onlook's architecture:

**Parent Window (Editor)**
- Runs the main UI (inspector, toolbar, code viewer)
- Sends style updates via `postMessage`
- Receives selection events from iframe

**Iframe (/preview route)**
- Renders the actual demo components
- Runs `preload.js` for element selection
- Sends click events to parent via `postMessage`
- Applies style updates from parent

**Communication Flow:**
```
User clicks element in iframe
  → preload.js detects click, finds data-oid
  → postMessage to parent with element data
  → EditorStore updates selection
  → User changes style in inspector
  → ActionManager sends UPDATE_STYLE message
  → preload.js applies styles to element
```

### 1. OID System
Each JSX element gets a `data-oid` attribute injected during processing:

```tsx
<button data-oid="oid-abc123" className="...">
  Click me
</button>
```

### 2. Element Selection
Click any element in the canvas → EditorStore tracks selection via OID

### 3. Style Changes
Modify properties in Inspector → Creates an `UpdateStyleAction`:

```typescript
{
  type: 'update-style',
  oid: 'oid-abc123',
  updates: [{ property: 'backgroundColor', value: 'red', oldValue: 'blue' }]
}
```

### 4. AST Transformation
Action Manager:
1. Converts action to `TransformRequest`
2. Parses source code to AST
3. Finds JSX element by OID
4. Modifies attributes/styles
5. Generates updated code

### 5. Live Code Update
Monaco editor displays the modified code in real-time

### 6. Undo/Redo
History stack maintains all actions with inverse transformations

## Running the Demo

```bash
# Install dependencies
bun install

# Start dev server
bun run dev

# Open http://localhost:3000
```

## Usage

1. **Select an element**: Click any element in the canvas (it will be outlined in blue)
2. **View OID**: See the element's OID in the toolbar and inspector
3. **Edit styles**: Change background color, text color, or padding in the inspector
4. **Watch code update**: The code viewer shows the modified JSX in real-time
5. **Undo/Redo**: Use toolbar buttons to navigate history

## Key Simplifications vs Full Onlook

- ✅ **Iframe isolation** - Implemented with postMessage communication
- ✅ **Lightweight preload script** - Handles element selection and style updates
- ❌ In-memory file system (no actual file I/O)
- ❌ Simplified component instance detection
- ❌ Style attribute updates (not Tailwind class generation)
- ❌ No Penpal RPC library (simple postMessage instead)

## Technologies

- **Next.js 15** (App Router)
- **TypeScript**
- **MobX** (state management)
- **Babel** (AST parsing/transformation)
- **Monaco Editor** (code display)
- **Tailwind CSS** (styling)

## Learn More

This demo is inspired by [Onlook](https://github.com/onlook-dev/onlook), an open-source visual editor for React.

To explore the full Onlook implementation:
- OID system: `/packages/parser/src/ids.ts`
- AST transformation: `/packages/parser/src/code-edit/`
- Action system: `/apps/web/client/src/components/store/editor/action/`
- Code management: `/packages/file-system/src/code-fs.ts`
