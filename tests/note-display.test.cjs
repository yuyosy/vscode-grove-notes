const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { load } = require('./helpers.cjs');

const { getNoteDisplayLabel } = load('src/utils/file-utils.ts');

test('activity labels handle root notes, shallow folders, omitted folders and separators', () => {
  const root = path.resolve('notes');
  const cases = [
    ['note.md', ['note.md', 'note.md', 'note.md', 'note.md']],
    ['projects/note.md', ['projects/note.md', 'note.md', 'projects/note.md', 'projects/note.md']],
    ['projects/topic/note.md', ['projects/topic/note.md', 'note.md', 'topic/note.md', 'projects/.../note.md']],
    ['projects/topic/subtopic/note.md', ['projects/topic/subtopic/note.md', 'note.md', 'subtopic/note.md', 'projects/.../note.md']],
  ];
  const formats = ['relativePath', 'fileName', 'parentFolder', 'topFolder'];
  for (const [relative, expected] of cases) {
    const file = path.join(root, ...relative.split('/'));
    for (const [index, format] of formats.entries()) {
      assert.equal(getNoteDisplayLabel(root, file, format, 'slash'), expected[index]);
      assert.equal(getNoteDisplayLabel(root, file, format, 'backslash'), expected[index].replaceAll('/', '\\'));
    }
  }
});

test('Recent and Pinned settings can select different formats and default to file names', () => {
  const settings = {};
  const { getNoteDisplayFormat } = load('src/config.ts', {
    vscode: {
      workspace: {
        getConfiguration: () => ({ get: (key) => settings[key] }),
      },
    },
  });
  assert.equal(getNoteDisplayFormat('recent'), 'fileName');
  assert.equal(getNoteDisplayFormat('pinned'), 'fileName');
  settings['view.recentDisplayFormat'] = 'parentFolder';
  settings['view.pinnedDisplayFormat'] = 'topFolder';
  assert.equal(getNoteDisplayFormat('recent'), 'parentFolder');
  assert.equal(getNoteDisplayFormat('pinned'), 'topFolder');
});
