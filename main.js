
const client = new window.WebTorrent()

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

    torrent.on('download', () => {
      progressBar.value = Math.round(torrent.progress * 100)
      showStatus(
        'Downloading: ' + torrent.name +
        ' - ' + progressBar.value + '%'
      )
    })

    torrent.on('done', () => {
      progressBar.value = 100
      showStatus('Download completed!')
    })

    torrent.files.forEach((file) => {
      const item = document.createElement('div')
      item.style.marginTop = '15px'
      item.textContent = file.name
      downloads.appendChild(item)

      const link = document.createElement('a')
      link.textContent = 'Save ' + file.name
      link.style.display = 'block'
      link.style.color = '#38d9ff'
      link.style.marginTop = '8px'

      item.appendChild(link)

      file.getBlob((error, blob) => {
        if (error) {
          showStatus('File error: ' + error.message)
          return
        }

        const url = URL.createObjectURL(blob)
        link.href = url
        link.download = file.name
      })
    })
  })
}

startButton.addEventListener('click', () => {
  const magnet = magnetInput.value.trim()

  if (!magnet.startsWith('magnet:')) {
    showStatus('Enter a valid magnet link.')
    return
  }

  addTorrent(magnet)
})

torrentInput.addEventListener('change', () => {
  const file = torrentInput.files[0]
  if (file) addTorrent(file)
})

client.on('error', (error) => {
  showStatus('Error: ' + error.message)
})
