import * as fs from "fs";
import * as path from "path";
import readXlsxFile from "read-excel-file/node";
import { download } from "./downloader";

export async function readExcel(filePath = "./data.xlsx", save = download, baseDir = __dirname): Promise<void> {
  const sheets = await readXlsxFile(filePath);

  for (const { sheet, data: rows } of sheets) {
    console.log("Processing sheet:", sheet);

    if (rows.length === 0) {
      console.log("No data found in the sheet.");
      continue;
    }

    const parentFolder = rows[0][0]?.toString().trim() || "videos";
    const dirPath = path.join(baseDir, parentFolder);
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`Created parent folder: ${dirPath}`);

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length < 2) continue;

      const videoName = row[0]?.toString().trim() || `video_${i}`;
      const videoUrl = row[1]?.toString().trim();

      if (!videoUrl) {
        console.log(`Skipping row ${i + 1} - no URL provided`);
        continue;
      }
      const numberedName = `${i}. ${videoName}.mp4`;
      const outputPath = path.join(dirPath, numberedName);
      console.log(`Downloading (${i}/${rows.length - 1}): ${videoUrl}`);
      try {
        await save(videoUrl, outputPath);
        console.log(`✅ Success: ${numberedName}`);
      } catch (error) {
        console.error(`❌ Failed to download ${videoUrl}:`, error);
      }
    }
  }
}

if (require.main === module) {
  readExcel().catch(error => { console.error(error); process.exitCode = 1; });
}
