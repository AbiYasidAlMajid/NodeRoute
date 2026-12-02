export class ScreenController {
  show(name) { document.querySelectorAll('.screen').forEach((screen) => { const active = screen.id === `${name}-screen`; screen.hidden = !active; screen.classList.toggle('screen--active', active); }); }
  renderLevelList(levels, progress, onSelect) {
    const list = document.querySelector('#level-list'); list.replaceChildren();
    levels.forEach((level) => {
      const card = document.createElement('article'); card.className = 'level-card';
      const best = progress.levels[level.id];
      card.innerHTML = `<div class="level-card__meta"><span>${level.worldLabel}</span><span>${best ? '★'.repeat(best.stars) : 'Belum dimainkan'}</span></div><h3>${level.title}</h3><p>${level.description}</p>`;
      const button = document.createElement('button'); button.className = 'button button--primary'; button.type = 'button'; button.textContent = 'Mainkan'; button.addEventListener('click', () => onSelect(level.id));
      card.append(button); list.append(card);
    });
  }
}
