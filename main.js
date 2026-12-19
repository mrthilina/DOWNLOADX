
import WebTorrent from 'webtorrent'

const client = new WebTorrent()

const magnetInput = document.getElementById('magnet')
const torrentInput = document.getElementById('torrentFile')
const startButton = document.getElementById('startTorrent')
const progressBar = document.getElementById('progress')
const statusText = document.getElementById('status')
const downloads = document.getElementById('downloads')

function showStatus(message) {
  statusText.textContent = message
}

function addTorrent(source) {
  showStatus('Connecting to torrent...')

  client.add(source, (torrent) => {
    showStatus('Downloading: ' + torrent.name)

    const updateProgress = () => {
      progressBar.value = Math.round(torrent.progress * 100)
      showStatus(
        'Downloading: ' +
        torrent.name +
        ' - ' +
        progressBar.value +
        '%'
      )
    }

    torrent.on('download', updateProgress)
    torrent.on('done', () => {
      progressBar.value = 100
      showStatus('Download completed!')
    })

    torrent.files.forEach((file) => {
      const item = document.createElement('div')
      item.className = 'download-item'
      item.textContent = file.name
      downloads.appendChild(item)

      file.getBlob((error, blob) => {
        if (error) {
          showStatus('File error: ' + error.message)
          return
        }

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download = file.name
        link.textContent = 'Save ' + file.name
        link.style.display = 'block'
        link.style.color = '#38d9ff'
        link.style.marginTop = '10px'

        item.appendChild(link)
      })
    })
  })
}

startButton.addEventListener('click', () => {
  const magnet = magnetInput.value.trim()

  if (!magnet.startsWith('magnet:')) {
    showStatus('Please enter a valid magnet link.')
    return
  }

  addTorrent(magnet)
})

torrentInput.addEventListener('change', () => {
  const file = torrentInput.files[0]

  if (!file) return

  addTorrent(file)
})

client.on('error', (error) => {
  showStatus('Error: ' + error.message)
})

