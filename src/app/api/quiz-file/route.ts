import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
    const fileName = process.env.QUIZ_FILE;
    if (!fileName) {
        return NextResponse.json({ error: "QUIZ_FILE not set" }, { status: 404 });
    }

    // Resolve relative to project root (cwd)
    const filePath = path.isAbsolute(fileName)
        ? fileName
        : path.join(process.cwd(), fileName);

    try {
        const content = fs.readFileSync(filePath, "utf-8");
        const parsed = JSON.parse(content);
        return NextResponse.json({ data: parsed, fileName: path.basename(filePath) });
    } catch {
        return NextResponse.json(
            { error: `Не удалось прочитать файл: ${filePath}` },
            { status: 500 }
        );
    }
}
