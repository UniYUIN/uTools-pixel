const activityDOM = document.getElementById('activity')
const mainDOM = document.getElementById('main')

const importDOM = document.getElementById('import')
const exportDOM = document.getElementById('export')
const copyDOM = document.getElementById('copy')

/**
 * 原图dom
 */
const srcDOM = document.getElementById('src')

/**
 * 输出dom
 */
const pixelDOM = document.getElementById("pixel")
const pixelCtx = pixelDOM.getContext('2d')

/**
 * 像素化dom
 */
const canvasDOM = document.getElementById('canvas')
const canvasCtx = canvasDOM.getContext('2d')

const fileDOM = document.getElementById('file')
const precisionDOM = document.getElementById('precision')
const downloaderDOM = document.getElementById('downloader')

var file

/**
 * 精度
 */
var precision = 50

const clientWidth = 320

activityDOM.addEventListener('click', () => {
	fileDOM.click()
})

importDOM.addEventListener('click', () => {
	fileDOM.click()
})

exportDOM.addEventListener('click', () => {
	downloaderDOM.click()
})

copyDOM.addEventListener('click', () => {
	utools.hideMainWindowPasteImage(downloaderDOM.href)

	utools.showNotification('复制成功')
})

precisionDOM.addEventListener('change', (e) => {
	precision = e.target.value
	toPixel(file)
	return true
})

fileDOM.addEventListener('change', async e => {
	const files = e.target.files
	if (!files?.length) {
		return
	}
	await toPixel(files[0])

	activityDOM.style.display = 'none'
	mainDOM.style.display = 'block'

	utools.showMainWindow()
})

const toPixel = async function(f) {
	file = f

	const [promise, onResolve, onReject] = createPromise()

	const img = await readFile(file)

	await loadImage(img)

	const ratio = srcDOM.naturalHeight / srcDOM.naturalWidth

	const scale = clientWidth / srcDOM.naturalWidth

	srcDOM.width = srcDOM.naturalWidth * scale
	srcDOM.height = srcDOM.naturalHeight * scale

	//
	canvasDOM.width = precision * srcDOM.width / 100
	canvasDOM.height = canvasDOM.width
	canvasCtx.drawImage(srcDOM, 0, 0, canvasDOM.width, canvasDOM.height)

	pixelDOM.width = srcDOM.width
	pixelDOM.height = srcDOM.height

	pixelCtx.imageSmoothingEnabled =
		pixelCtx.mozImageSmoothingEnabled =
		pixelCtx.webkitImageSmoothingEnabled =
		pixelCtx.msImageSmoothingEnabled = false

	pixelCtx.drawImage(canvasDOM, 0, 0, pixelDOM.width, pixelDOM.height)

	downloaderDOM.href = pixelDOM.toDataURL('image/png', 1)
	downloaderDOM.download = 'pixel_' + file.name.split('.')[0] + '.png'

	onResolve()

	return promise
}

const readFile = function(file) {
	const [promise, onResolve, onReject] = createPromise()

	const fileReader = new FileReader()

	fileReader.addEventListener('loadend', async e => {
		if (e.target?.result) {
			onResolve(e.target.result)
		} else {
			onReject()
		}
	})

	fileReader.readAsDataURL(file)

	return promise
}

const loadImage = function(fileUrl) {
	const [promise, onResolve, onReject] = createPromise()

	srcDOM.onload = () => {
		onResolve()
	}

	srcDOM.src = fileUrl

	return promise
}

const createPromise = function() {
	var onResolve, onReject
	const promise = new Promise((resolve, reject) => {
		onResolve = resolve
		onReject = reject
	})

	return [promise, onResolve, onReject]
}