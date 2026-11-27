// =====================================================================
// TEST DATA READER
// Loads JSON test-data files from /testdata.
// (Tests can also simply `import data from '../../testdata/x.json'`
//  - both ways are shown in the project.)
// =====================================================================
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'testdata');

export function readJson(relativePath) {
  const full = path.join(DATA_DIR, relativePath);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}
