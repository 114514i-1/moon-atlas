// 在仓库目录运行 node tests/reachability.cjs，可复现并打印 30 个可达组合。
const assert = require('node:assert/strict');
require('../data.js');
const {animals, dimensions, questions, result} = globalThis.AtlasData;

for (const mode of ['simple', 'detailed']) {
  const items = questions(mode);
  const perDimension = mode === 'simple' ? 3 : 6;
  assert.equal(items.length, dimensions.length * perDimension);
  for (const [dimension] of dimensions.entries()) {
    assert.equal(items.filter(q => q.dimension === dimension).length, perDimension);
  }
  for (const animal of animals) {
    const remaining = animal.profile.map(n => Math.round(n * 3 * perDimension / 100));
    const answers = items.map(({options, dimension}) => {
      const points = Math.min(3, remaining[dimension]);
      remaining[dimension] -= points;
      return options.findIndex(option => option.value === points);
    });
    const actual = result(mode, answers);
    assert.equal(actual.animal.id, animal.id);
    assert.notEqual(actual.second.id, animal.id);
    assert.ok(items.some((q, i) => actual.scenario.includes(q.options[answers[i]].text)));
    assert.deepEqual(result(mode, answers), actual);
    const edited = answers.slice();
    edited[0] = (edited[0] + 1) % 4;
    assert.notDeepEqual(result(mode, edited).scores, actual.scores);
    console.log(mode, animal.name, answers.map(i => 'ABCD'[i]).join(''));
  }
}
