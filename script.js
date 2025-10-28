const keywordsEl = document.getElementById('keywords');
const styleEl = document.getElementById('style');
const generateBtn = document.getElementById('generate');
const resultsList = document.getElementById('resultsList');
const copyAllBtn = document.getElementById('copyAll');
const exportCsvBtn = document.getElementById('exportCsv');
const keywordInput = document.getElementById('keywordInput');
const tagsEl = document.getElementById('tags');
const clearKeywordsBtn = document.getElementById('clearKeywords');
const suggestionChips = document.querySelectorAll('.chip');
const quantityEl = document.getElementById('quantity');
const tabs = document.querySelectorAll('.tab-btn');
const favoritesListEl = document.getElementById('favoritesList');

// favorites stored as Set of names
const FAVORITES_KEY = 'namegen:favorites';
let favorites = new Set(JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'));

function tokenize(input){
  return input.split(/\s*,\s*|\s+/).filter(Boolean);
}

// tags management
let tagSet = new Set();
function addTag(t){
  t = t.trim().toLowerCase();
  if(!t) return;
  tagSet.add(t);
  renderTags();
}
function removeTag(t){ tagSet.delete(t); renderTags(); }
function renderTags(){
  tagsEl.innerHTML = '';
  Array.from(tagSet).forEach(t=>{
    const el = document.createElement('span');
    el.className = 'tag';
    el.innerHTML = `${t} <span class="remove">✕</span>`;
    el.querySelector('.remove').onclick = ()=>removeTag(t);
    tagsEl.appendChild(el);
  });
}

keywordInput.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    e.preventDefault();
    addTag(keywordInput.value);
    keywordInput.value = '';
  }
});

clearKeywordsBtn.addEventListener('click', ()=>{ tagSet.clear(); renderTags(); keywordInput.value = ''; });

suggestionChips.forEach(chip=>{ chip.addEventListener('click', ()=>{ addTag(chip.textContent); }); });

function randomChoice(arr){
  return arr[Math.floor(Math.random()*arr.length)];
}

function suffixesForStyle(style){
  switch(style){
    case 'moderno': return ['ly','io','hub','space','co'];
    case 'clássico': return ['&Co','Studios','House','Works','Prime'];
    case 'divertido': return ['ito','boom','pop','zz','go'];
    default: return ['io'];
  }
}

function generateNames(keywords, style, count=10){
  const words = keywords.length?keywords:['nova','brisa','porto','vivo','luz'];
  const suffixes = suffixesForStyle(style);
  const names = new Set();
  while(names.size < count){
    const a = randomChoice(words);
    const b = Math.random() > 0.5 ? randomChoice(words) : '';
    const sep = Math.random()>0.6 ? '' : '-';
    const suf = Math.random()>0.5 ? randomChoice(suffixes) : '';
    const raw = `${a}${sep}${b}`.replace(/-$/, '');
    let candidate = raw;
    if(suf) candidate = suf.match(/[A-Za-z]/) ? `${raw}${suf}` : `${raw}${suf}`;
    candidate = candidate.replace(/\s+/g,'');
    // normalize basic
    candidate = candidate.toLowerCase();
    names.add(candidate);
    if(names.size>500) break; // safety
  }
  return Array.from(names);
}

function simulateDomainCheck(name){
  // Simulated availability rules:
  // - names shorter than 6 chars and without digits: likely available
  // - names containing common words: less likely
  const score = Math.random();
  const short = name.length <= 6;
  const digits = /\d/.test(name);
  let available = score > 0.6;
  if(short && !digits) available = score > 0.3;
  if(name.includes('shop')||name.includes('store')) available = score > 0.8;
  return available;
}

function renderResults(names){
  resultsList.innerHTML = '';
  names.forEach(n => {
    const li = document.createElement('li');
    const left = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'name';
    nameEl.textContent = n;
    const meta = document.createElement('div');
    meta.className = 'meta';
    const avail = simulateDomainCheck(n);
    meta.textContent = avail? 'domínio .com provavelmente disponível' : 'domínio .com provavelmente indisponível';
    left.appendChild(nameEl);
    left.appendChild(meta);

    const actions = document.createElement('div');
    const copyBtn = document.createElement('button');
    copyBtn.className = 'small-btn';
    copyBtn.textContent = 'Copiar';
    copyBtn.onclick = ()=>{navigator.clipboard.writeText(n)};
    const openBtn = document.createElement('button');
    openBtn.className = 'small-btn';
    openBtn.textContent = 'Procurar';
    openBtn.onclick = ()=>{
      const url = `https://www.google.com/search?q=${encodeURIComponent(n+'.com')}`;
      window.open(url, '_blank');
    };
    const favBtn = document.createElement('button');
    favBtn.className = 'fav-btn';
    favBtn.textContent = favorites.has(n) ? 'Favorito' : '❤';
    if(favorites.has(n)) favBtn.classList.add('favorited');
    favBtn.onclick = ()=>{
      toggleFavorite(n);
      favBtn.classList.toggle('favorited');
      favBtn.textContent = favorites.has(n) ? 'Favorito' : '❤';
      renderFavorites();
    };
    actions.appendChild(copyBtn);
    actions.appendChild(openBtn);
    actions.appendChild(favBtn);

    li.appendChild(left);
    li.appendChild(actions);
    resultsList.appendChild(li);
  });
}

function renderFavorites(){
  favoritesListEl.innerHTML = '';
  const arr = Array.from(favorites);
  if(arr.length===0){
    favoritesListEl.innerHTML = '<li><div class="meta">Nenhum favorito ainda — marque alguns na aba Resultados.</div></li>';
    return;
  }
  arr.forEach(n=>{
    const li = document.createElement('li');
    const left = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'name';
    nameEl.textContent = n;
    left.appendChild(nameEl);
    const actions = document.createElement('div');
    const copyBtn = document.createElement('button');
    copyBtn.className = 'small-btn';
    copyBtn.textContent = 'Copiar';
    copyBtn.onclick = ()=>navigator.clipboard.writeText(n);
    const removeBtn = document.createElement('button');
    removeBtn.className = 'fav-btn favorited';
    removeBtn.textContent = 'Remover';
    removeBtn.onclick = ()=>{ toggleFavorite(n); renderFavorites(); }
    actions.appendChild(copyBtn);
    actions.appendChild(removeBtn);
    li.appendChild(left);
    li.appendChild(actions);
    favoritesListEl.appendChild(li);
  });
}

function toggleFavorite(name){
  if(favorites.has(name)) favorites.delete(name);
  else favorites.add(name);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(Array.from(favorites)));
}

generateBtn.addEventListener('click', ()=>{
  generateBtn.disabled = true;
  const keywords = Array.from(tagSet);
  const style = styleEl.value;
  const qty = parseInt(quantityEl.value || '10', 10);
  setTimeout(()=>{ // simulate light work
    const names = generateNames(keywords, style, qty);
    renderResults(names);
    renderFavorites();
    generateBtn.disabled = false;
  }, 250);
});

copyAllBtn.addEventListener('click', async ()=>{
  const items = Array.from(resultsList.querySelectorAll('.name')).map(n=>n.textContent).join('\n');
  try{
    await navigator.clipboard.writeText(items);
    alert('Nomes copiados para a área de transferência');
  }catch(e){
    alert('Não foi possível copiar — permita acesso à área de transferência.');
  }
});

exportCsvBtn.addEventListener('click', ()=>{
  const items = Array.from(resultsList.querySelectorAll('.name')).map(n=>n.textContent);
  if(items.length===0){ alert('Gere nomes antes de exportar.'); return; }
  const csv = items.map(i=>`"${i}"`).join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nomes.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// tabs logic
tabs.forEach(btn=>{
  btn.addEventListener('click', ()=>{
    tabs.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// initial render of favorites
document.addEventListener('DOMContentLoaded', ()=>{
  const initial = generateNames([], 'moderno', 8);
  renderResults(initial);
  renderFavorites();
});

// small UX: generate initial examples
document.addEventListener('DOMContentLoaded', ()=>{
  const initial = generateNames([], 'moderno', 8);
  renderResults(initial);
});
