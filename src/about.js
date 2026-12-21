const aboutBack = document.querySelector('#about-back')
let leavingAbout = false

aboutBack.addEventListener('click', event => {
 if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
 try {
  if (localStorage.getItem('still-motion') === 'true') return
 } catch {}
 event.preventDefault()
 if (leavingAbout) return
 leavingAbout = true
 document.body.classList.add('about-leaving')
 setTimeout(() => window.location.replace(aboutBack.href), 180)
})

window.addEventListener('pageshow', () => {
 leavingAbout = false
 document.body.classList.remove('about-leaving')
 try {
  document.body.classList.toggle('static', localStorage.getItem('still-motion') === 'true')
 } catch {}
})
