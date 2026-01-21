const fs = require('fs')
const path = require('path')

const sourceDir = 'src'
const destinationDir = 'dist/src'
const extensions = ['html']

function copyFiles(source, destination) {
	const files = fs.readdirSync(source)

  for(const file of files) {
    const sourcePath = path.join(source, file)
		const destinationPath = path.join(destination, file)

		if (fs.statSync(sourcePath).isDirectory()) {
			fs.mkdirSync(destinationPath, { recursive: true })
			copyFiles(sourcePath, destinationPath)
		} else if (extensions.some((e) => file.endsWith('.' + e))) {
			fs.copyFileSync(sourcePath, destinationPath)
		}
  }
}

copyFiles(sourceDir, destinationDir)
