import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILE_UPLOAD_TEXT, formatFileSize, uploadProgressView } from '../src/fileUpload.ts';

test('a size takes the largest unit that keeps it at one or more, in steps of 1024', () => {
  assert.equal(formatFileSize(512, 'en'), '512 byte');
  assert.equal(formatFileSize(2_458, 'en'), '2.4 KB');
  assert.equal(formatFileSize(16_043_213, 'en'), '15.3 MB');
  assert.equal(formatFileSize(3 * 1024 ** 3, 'en'), '3 GB');
});

test('a 4 TB disk reads as the 3.6 TB a system shows for it', () => {
  assert.equal(formatFileSize(4e12, 'en'), '3.6 TB');
});

test('three digits before the point need none after it', () => {
  assert.equal(formatFileSize(245.6 * 1024 ** 2, 'en'), '246 MB');
});

test('a size is written in the language of the page', () => {
  assert.equal(formatFileSize(2_458, 'de'), '2,4 KB');
});

test('the kilobyte is written with a capital, as every larger unit is', () => {
  assert.equal(formatFileSize(2_048, 'fr'), '2\u202fKo');
  assert.equal(formatFileSize(2_048, 'ru').replace(/\s/, ' '), '2 КБ');
  assert.equal(formatFileSize(2_048, 'fi').replace(/\s/, ' '), '2 Kt');
  assert.equal(formatFileSize(2_048, 'ja').replace(/\s/, ' '), '2 KB');
});

test('a language that spells the kilobyte out keeps its word', () => {
  assert.match(formatFileSize(2_048, 'ar'), /كيلوبايت/);
});

test('a refused file is named with its reason', () => {
  assert.equal(FILE_UPLOAD_TEXT.refused('scan.tiff', 'FILE_TOO_LARGE'), 'scan.tiff is too large');
});

test('a file going up fills its row by its share, and stops filling once it is there', () => {
  assert.deepEqual(uploadProgressView(undefined), { state: undefined, share: undefined });
  assert.deepEqual(uploadProgressView(0.4), { state: 'sending', share: 0.4 });
  assert.deepEqual(uploadProgressView(1), { state: 'done', share: 1 });
  assert.deepEqual(uploadProgressView(1.3), { state: 'done', share: 1 });
  assert.deepEqual(uploadProgressView(-1), { state: 'sending', share: 0 });
});
