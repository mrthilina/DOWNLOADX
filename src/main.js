
import WebTorrent from 'webtorrent'

const client = new WebTorrent()

const status = document.getElementById('status')
const magnetInput = document.getElementById('magnet')
const torrentFile = document.getElementById('torrentFile')
const progress = document.getElementById('progress')
const downloads = document.getElementById('downloads')

function addTorrent(source) {
  status.textContent = 'Connecting to torrent peers...'

  client.add(source, torrent => {
    status.textContent = 'Torrent: ' + torrent.name

    const item = document.createElement('div')
    downloads.appendChild(item)

    function update() {
      progress.value = torrent.progress * 100
      item.textContent = torrent.name + ' — ' +
        (torrent.progress * 100).toFixed(1) + '%'
    }

    torrent.on('download', update)

    torrent.on('done', () => {
      update()
      status.textContent = 'Download completed!'
    })

    update()

    torrent.files.forEach(file => {
      const button = document.createElement('button')
      button.textContent = 'Save ' + file.name

      button.onclick = () => {
        file.getBlob((err, blob) => {
          if (err) {
            status.textContent = 'File preparation failed'
            return
          }

          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = file.name
          a.click()
          setTimeout(() => URL.revokeObjectURL(url), 60000)
        })
      }

      downloads.appendChild(button)
    })
  })
}

document.getElementById('startTorrent').onclick = () => {
  const magnet = magnetInput.value.trim()

  if (!magnet.startsWith('magnet:?')) {
    status.textContent = 'Invalid magnet link'
    return
  }

  addTorrent(magnet)
}

torrentFile.onchange = event => {
  const file = event.target.files[0]
  if (file) addTorrent(file)
}

