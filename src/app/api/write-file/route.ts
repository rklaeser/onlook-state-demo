import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const { filePath, code } = await request.json();

    if (!filePath || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Invalid request: filePath and code are required' },
        { status: 400 }
      );
    }

    // Security: only allow writing to demo component files
    if (!filePath.startsWith('src/components/demo/')) {
      return NextResponse.json(
        { error: 'Can only write to demo components' },
        { status: 403 }
      );
    }

    // Write to file
    const fullPath = join(process.cwd(), filePath);
    await writeFile(fullPath, code, 'utf-8');

    console.log(`✅ Wrote file: ${filePath}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error writing file:', error);
    return NextResponse.json(
      { error: 'Failed to write file' },
      { status: 500 }
    );
  }
}
