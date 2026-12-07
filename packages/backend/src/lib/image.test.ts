import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test } from 'vitest'
import { sizeOf } from './image.js'

test(
  'sizeOf reads image dimensions from a file',
  async () => {
    const directory = await mkdtemp(join(tmpdir(), 'mzm-image-size-'))
    const path = join(directory, 'one-pixel.png')
    const pngHeader = Buffer.from([
      137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0,
      1, 0, 0, 0, 1
    ])

    try {
      await writeFile(path, pngHeader)
      await expect(sizeOf(path)).resolves.toStrictEqual({ width: 1, height: 1 })
    } finally {
      await rm(directory, { force: true, recursive: true })
    }
  },
  1000
)
