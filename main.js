const statusElement = document.getElementById('status')

async function loadWebTorrent() {
  statusElement.textContent = 'Loading torrent engine…'
  try {
    const module = await import('https://esm.sh/webtorrent@3.0.21/dist/webtorrent.min.js')
    const WebTorrent = module.default || module.WebTorrent
    if (typeof WebTorrent !== 'function') {
      throw new Error('WebTorrent module did not expose its client constructor')
    }
    startApp(new WebTorrent())
  } catch (error) {
    statusElement.textContent = 'Could not load torrent engine: ' + (error.message || String(error)) + '. Check internet connection and refresh.'
    console.error(error)
  }
}

function startApp(client) {
const magnetInput = document.getElementById('magnet')
const torrentInput = document.getElementById('torrentFile')
const startButton = document.getElementById('startTorrent')
const progressBar = document.getElementById('progress')
const statusText = document.getElementById('status')
const downloads = document.getElementById('downloads')

function showStatus(message) {
  statusText.textContent = message
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return (bytes / (1024 ** index)).toFixed(index === 0 ? 0 : 1) + ' ' + units[index]
}

function addTorrent(source) {
  startButton.disabled = true
  progressBar.value = 0
  downloads.replaceChildren()
  showStatus('Connecting… Looking for WebRTC-compatible peers.')

  try {
    const torrent = client.add(source, {
      announce: [
        'wss://tracker.webtorrent.dev',
        'wss://tracker.novage.com.ua',
        'wss://tracker.openwebtorrent.com'
      ]
    })
    showStatus('Searching for peers via WebSocket trackers…')

    torrent.on('infoHash', () => {
      showStatus('Torrent found. Waiting for metadata…')
    })

    torrent.on('metadata', () => {
      showStatus('Torrent metadata received: ' + (torrent.name || 'Torrent'))
      startButton.disabled = false

      torrent.on('download', () => {
        const percent = Math.round(torrent.progress * 100)
        progressBar.value = percent
        showStatus(
          'Downloading: ' + (torrent.name || 'Torrent') +
          ' · ' + percent + '%' +
          ' · ' + formatBytes(torrent.downloaded) +
          ' / ' + formatBytes(torrent.length)
        )
      })

      torrent.on('done', () => {
        progressBar.value = 100
        showStatus('Download completed. Save your files below.')
      })

      torrent.on('warning', (error) => {
        showStatus('Tracker/peer warning: ' + error.message + '. Trying other available trackers…')
      })

      torrent.files.forEach((file) => {
        const item = document.createElement('div')
        item.style.marginTop = '15px'

        const name = document.createElement('div')
        name.textContent = file.name

        const size = document.createElement('small')
        size.textContent = formatBytes(file.length)
        size.style.display = 'block'
        size.style.color = '#aab7ca'
        size.style.marginTop = '4px'

        const link = document.createElement('a')
        link.textContent = 'Preparing file…'
        link.style.display = 'block'
        link.style.color = '#38d9ff'
        link.style.marginTop = '8px'

        item.append(name, size, link)
        downloads.appendChild(item)

        file.getBlob((error, blob) => {
          if (error) {
            link.textContent = 'Could not prepare file'
            showStatus('File error: ' + error.message)
            return
          }

          const url = URL.createObjectURL(blob)
          link.href = url
          link.download = file.name
          link.textContent = 'Save ' + file.name
        })
      })

    })

    torrent.on('error', (error) => {
      showStatus('Torrent error: ' + error.message + '. This torrent may not have WebRTC peers.')
      startButton.disabled = false
    })

    // Keep the button enabled so the user can retry after a timeout.
    window.setTimeout(() => {
      if (startButton.disabled) {
        showStatus('Still waiting for peers. This torrent may only have UDP/TCP peers, which iPhone browsers cannot connect to.')
        startButton.disabled = false
      }
    }, 20000)
  } catch (error) {
    showStatus('Could not start torrent: ' + error.message)
    startButton.disabled = false
  }
}

startButton.addEventListener('click', () => {
  const magnet = magnetInput.value.trim()

  if (!magnet.startsWith('magnet:?')) {
    showStatus('Please enter a valid magnet link.')
    return
  }

  addTorrent(magnet)
})

torrentInput.addEventListener('change', () => {
  const file = torrentInput.files && torrentInput.files[0]
  if (file) addTorrent(file)
})

client.on('error', (error) => {
  showStatus('Torrent client error: ' + error.message)
  startButton.disabled = false
})

window.addEventListener('beforeunload', () => {
  client.destroy()
})
}

loadWebTorrent()

function setupDirectDownload() {
  const input = document.getElementById('directUrl')
  const button = document.getElementById('startDirect')
  const status = document.getElementById('status')
  const downloads = document.getElementById('downloads')
  if (!input || !button) return

  button.addEventListener('click', () => {
    const value = input.value.trim()
    let parsed
    try { parsed = new URL(value) } catch {
      status.textContent = 'Please enter a valid http:// or https:// file URL.'
      return
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      status.textContent = 'Only HTTP and HTTPS download links are supported.'
      return
    }

    const link = document.createElement('a')
    link.href = parsed.href
    link.textContent = 'Open / save download'
    link.rel = 'noopener'
    link.target = '_blank'
    link.style.display = 'block'
    link.style.marginTop = '12px'
    link.style.color = '#38d9ff'
    downloads.replaceChildren(link)
    status.textContent = 'Ready. Tap the link below to start downloading. The source website may require sign-in or may block downloads.'
  })
}

setupDirectDownload()
