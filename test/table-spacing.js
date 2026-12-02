'use strict';
var assert = require('assert');
var PassThrough = require('stream').PassThrough;
var blessed = require('blessed');
var Table = require('../lib/widget/table');

var screen = blessed.screen({
  input: new PassThrough(), output: new PassThrough(), terminal: 'xterm'
});

[0, 2].forEach(function(spacing) {
  var table = Table({screen: screen, columnWidth: [4, 3], columnSpacing: spacing});
  screen.append(table);
  table.setData({headers: ['key', '|'], data: [['X', '|'], ['ABCD', '|'], ['ABCDE', '|']]});
  var secondColumn = 4 + spacing;
  assert.strictEqual(table.getContent().indexOf('|'), secondColumn);
  table.rows.items.forEach(function(row) {
    assert.strictEqual(row.getContent().indexOf('|'), secondColumn);
  });
});
screen.leave();
