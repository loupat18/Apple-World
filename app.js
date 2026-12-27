let devices = [];
let activeCategory = 'Tutti';

async function init() {
  const res = await fetch('data.json');
  devices = await res.json();
  render();

  document.getElementById('searchInput').addEventListener('input', render);
  document.querySelectorAll('#categoryFilters .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#categoryFilters .chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.category;
      render();
    });
  });
}

function render() {
  const query = document.getElementById('searchInput').value.toLowerCase().trim();
  const grid = document.getElementById('catalogGrid');
  grid.innerHTML = '';

  const filtered = devices.filter(d => {
    const matchCat = activeCategory === 'Tutti' || d.category === activeCategory;
    const matchText = d.name.toLowerCase().includes(query) || d.category.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  filtered.forEach(device => {
    const card = document.createElement('article');
    card.className = 'card';

    const firstColor = device.colors[0];
    const previewHtml = firstColor.image
      ? `<img src="${firstColor.image}" alt="${device.name} ${firstColor.name}" />`
      : `<div class="preview-placeholder" style="background:${firstColor.hex}">${device.category}</div>`;

    card.innerHTML = `
      <div class="preview">${previewHtml}</div>
      <div class="card-header">
        <h2>${device.name}</h2>
        <span class="year">${device.year}</span>
      </div>
      <div class="swatches">
        ${device.colors.map((c, i) => `
          <button class="swatch ${i === 0 ? 'active' : ''}" style="background:${c.hex}" title="${c.name}" data-idx="${i}"></button>
        `).join('')}
        <span class="color-name">${firstColor.name}</span>
      </div>
      <div class="prices">
        <div class="price-box">
          <span>${device.physicalLabel || 'Fisico'}</span>
          <strong>${device.pricePhysical ? '€ ' + device.pricePhysical : 'N/D'}</strong>
        </div>
        <div class="price-box">
          <span>Online</span>
          <strong>${device.priceOnline ? '€ ' + device.priceOnline : 'N/D'}</strong>
        </div>
      </div>
      <div class="store-links">
        ${device.links.map(l => `<a class="store-btn" href="${l.url}" target="_blank" rel="noopener">${l.store}</a>`).join('')}
      </div>
    `;

    card.querySelectorAll('.swatch').forEach(sw => {
      sw.addEventListener('click', () => {
        const c = device.colors[sw.dataset.idx];
        card.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
        sw.classList.add('active');
        card.querySelector('.color-name').textContent = c.name;
        const prev = card.querySelector('.preview');
        prev.innerHTML = c.image
          ? `<img src="${c.image}" alt="${device.name} ${c.name}" />`
          : `<div class="preview-placeholder" style="background:${c.hex}">${device.category}</div>`;
      });
    });

    grid.appendChild(card);
  });
}

init();
