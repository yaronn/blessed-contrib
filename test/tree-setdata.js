const assert = require('assert')
const { PassThrough } = require('stream')
const blessed = require('blessed')
const contrib = require('../')

const input = new PassThrough()
input.isTTY = true
input.setRawMode = () => {}
const screen = blessed.screen({
  input,
  output: new PassThrough(),
  terminal: 'xterm'
})

function makeData (leafName) {
  return {
    extended: true,
    children: {
      fruit: {
        children: {
          apple: { name: leafName },
          pear: {}
        }
      },
      veg: {
        children: {
          carrot: {}
        }
      }
    }
  }
}

try {
  const tree = contrib.tree({ screen, label: 'test' })
  screen.append(tree)

  tree.setData(makeData('apple v1'))
  // simulate the user expanding "fruit" interactively
  tree.data.children.fruit.extended = true
  tree.setData(tree.data)
  assert.ok(tree.nodeLines.some(n => n.name === 'apple v1'), 'leaf visible after expand')

  // caller rebuilds fresh data on an interval to update a leaf (#176)
  tree.setData(makeData('apple v2'))
  assert.strictEqual(tree.data.children.fruit.extended, true, 'expanded state preserved across setData')
  assert.ok(tree.nodeLines.some(n => n.name === 'apple v2'), 'updated leaf still visible')
  assert.strictEqual(tree.data.children.veg.extended, false, 'collapsed state preserved across setData')

  // explicit extended in the new data wins over preserved state
  const explicit = makeData('apple v3')
  explicit.children.fruit.extended = false
  tree.setData(explicit)
  assert.strictEqual(tree.data.children.fruit.extended, false, 'explicit new extended wins')

  console.log('Tree setData extended-preservation tests passed')
} finally {
  if (typeof screen.destroy === 'function') screen.destroy()
}
