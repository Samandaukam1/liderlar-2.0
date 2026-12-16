import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseRichText, richTextToPlain } from "../src/lib/articles/rich-text.ts";

test("article tables preserve cells, inline formatting, empty values and escaped separators", () => {
  const blocks = parseRichText('| Nom | Son | Izoh |\n| --- | ---: | :---: |\n| **Asl** | 12 | |\n| A\\|B | 0 | *Matn* |');
  const block = blocks[0]; assert.equal(block.type, 'table'); if (block.type !== 'table') return;
  assert.deepEqual(block.align, ['left', 'right', 'center']);
  assert.deepEqual(block.rows[0][0], [{ text: 'Asl', bold: true }]);
  assert.deepEqual(block.rows[0][2], []); assert.equal(block.rows[1][0][0].text, 'A|B');
});
test("image figures keep URL, source caption and alt; scripts and malformed directives remain text", () => {
  const image = { id: '1', url: 'https://media.example.uz/chart.png', alt: 'Diagramma', caption: '1-rasm. Natijalar' };
  assert.deepEqual(parseRichText('::image ' + JSON.stringify(image)), [{ type: 'image', ...image }]);
  assert.equal(richTextToPlain('::image ' + JSON.stringify(image)), 'Diagramma\n1-rasm. Natijalar');
  for (const url of ['javascript:alert(1)', 'data:image/svg+xml,<svg/>', 'http://localhost/image']) assert.equal(parseRichText('::image ' + JSON.stringify({ ...image, url }))[0].type, 'paragraph');
});
test("old paragraphs, references and escaped markup keep previous rendering", () => {
  assert.deepEqual(parseRichText('Asl matn.\n1. Adabiyot\n2. https://example.uz').map(block => block.type), ['paragraph', 'paragraph', 'paragraph']);
  assert.equal(parseRichText('\\| Nom |\n\\| --- |')[0].type, 'paragraph');
  assert.equal(parseRichText('| Nom | Son |\n| --- | --- |\n| Missing |')[0].type, 'paragraph');
});
test("admin and public website share exactly the same parser", t => {
  const admin = resolve('../liderlar-2.0-admin-main/src/lib/articles/rich-text.ts');
  if (!existsSync(admin)) return t.skip('Admin checkout not available');
  assert.equal(readFileSync(admin, 'utf8'), readFileSync('src/lib/articles/rich-text.ts', 'utf8'));
});
