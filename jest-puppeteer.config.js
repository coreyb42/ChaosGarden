module.exports = {
  launch: {
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: {
      width: 800,
      height: 600
    }
  },
  browserContext: 'default'
}; 