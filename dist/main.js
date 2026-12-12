const byId = id => document.getElementById(id)
const modal = document.querySelector('dialog')
const menu = byId('menu')
const input = byId('query')
const results = byId('results')
const message = byId('empty')
const toggles = document.querySelectorAll('.menu-toggle')
let guides
let searching = false
let saved = new Set()
try {
  saved = new Set(JSON.parse(localStorage.getItem('mint') || '[]'))
} catch { /* Keep bookmarks in memory when device storage is unavailable. */ }

function setMenu(open) {
  menu.hidden = !open
  toggles.forEach(button => button.setAttribute('aria-expanded', String(open)))
}
toggles.forEach(button => button.onclick = () => setMenu(menu.hidden))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false)
})
function paintBookmarks() {
  document.querySelectorAll('.save').forEach(button => {
    const active = saved.has(button.closest('article').dataset.url)
    button.classList.toggle('on', active)
    button.setAttribute('aria-pressed', String(active))
  })
}
document.addEventListener('click', e => {
  if (!e.target.closest('header') || e.target.closest('a')) setMenu(false)
  const button = e.target.closest('.save')
  if (!button) return
  const url = button.closest('article').dataset.url
  if (saved.has(url)) saved.delete(url)
  else saved.add(url)
  try { localStorage.setItem('mint', JSON.stringify([...saved])) } catch {}
  if (modal.open && !searching) showMatches()
  else paintBookmarks()
})
function makeCard(guide) {
  const article = document.createElement('article')
  article.dataset.url = guide.url
  const link = document.createElement('a')
  link.href = guide.url
  const cover = document.createElement('div')
  cover.className = guide.photo ? 'cover x0' : 'cover'
  const image = new Image()
  image.alt = ''
  image.loading = 'lazy'
  image.src = guide.image
  cover.append(image)
  const category = document.createElement('small')
  category.textContent = guide.dept
  const title = document.createElement('strong')
  title.className = 'result-title'
  title.textContent = guide.title
  link.append(cover, category, title)
  const button = document.createElement('button')
  button.className = 'save'
  button.setAttribute('aria-label', 'Save ' + guide.title)
  button.append(byId('show-saved').querySelector('svg').cloneNode(true))
  article.append(link, button)
  return article
}
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
function showMatches() {
  if (!guides || !modal.open) return
  const words = normalize(input.value).split(' ')
  const matches = guides.filter(g => searching ?
    words.every(w => g.index.includes(w)) : saved.has(g.url))
  results.replaceChildren(...matches.map(makeCard))
  message.textContent = matches.length ? '' : searching ?
    'No matches. Try “headphones” or “treadmill”.' : 'Use the bookmark on a guide to save it here.'
  paintBookmarks()
}
async function openBox(search, value = '') {
  setMenu(false)
  searching = search
  byId('heading').textContent = search ? 'Search guides' : 'Saved guides'
  input.hidden = !search
  input.value = value
  modal.showModal()
  if (search) input.focus()
  if (!guides) {
    message.textContent = 'Loading guides…'
    try {
      const { default: data } = await import('/search.js')
      guides = data.map(g => ({ ...g, index: normalize([g.title, g.dept, g.terms].join(' ')) }))
    } catch {
      message.textContent = 'Search is unavailable. Browse the guide directory below.'
      return
    }
  }
  showMatches()
}
byId('show-search').onclick = () => openBox(true)
byId('show-saved').onclick = () => openBox(false)
modal.querySelector('.close').onclick = () => modal.close()
modal.onclose = () => results.replaceChildren()
input.oninput = showMatches
const form = document.querySelector('form[role="search"]')
if (form) form.onsubmit = e => {
  e.preventDefault()
  openBox(true, form.querySelector('input').value)
}
paintBookmarks()
