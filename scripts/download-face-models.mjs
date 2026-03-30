/**
 * Legacy script name kept for npm `setup`.
 *
 * Eye tracking now uses MediaPipe Face Mesh + iris via TensorFlow.js; weights load
 * from TensorFlow Hub on first use. No files are downloaded here.
 */

console.log('No local face models required.')
console.log('MediaPipe Face Mesh (iris) loads from TensorFlow Hub when you first practice.')
process.exit(0)
