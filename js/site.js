// Utility
const qs = (sel, el=document) => el.querySelector(sel);
const escapeHtml = (str='') => String(str)
  .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('"','&quot;').replaceAll("'","&#39;");
const fmtDate = (iso='') => { const d = new Date(iso); if (isNaN(d)) return ''; return d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'2-digit'}); };

// Load JSON helper
async function fetchEpisodes(){ const res = await fetch('episodes-data/episodes.json',{cache:'no-store'}); if(!res.ok) throw new Error('Cannot load episodes.json'); const data = await res.json(); return data.sort((a,b)=> new Date(b.date)-new Date(a.date)); }

// JSON-LD helpers
function injectJSONLD(obj){ const s=document.createElement('script'); s.type='application/ld+json'; s.textContent=JSON.stringify(obj); document.head.appendChild(s); }
function seriesJSONLD(){ return {"@context":"https://schema.org","@type":"PodcastSeries","name":"The Bedtime Scientist","description":"Calm, factual bedtime science stories for kids and families.","url":location.origin+location.pathname,"publisher":{"@type":"Organization","name":"The Bedtime Scientist"}}; }
function episodeJSONLD(ep){ return {"@context":"https://schema.org","@type":"PodcastEpisode","partOfSeries":{"@type":"PodcastSeries","name":"The Bedtime Scientist"},"name":ep.title||"Untitled episode","datePublished":ep.date||"","description":ep.summary||"","url":location.href,"associatedMedia":ep.links?.audio?{"@type":"MediaObject","contentUrl":ep.links.audio}:undefined}; }

// Home
(async function(){ const wrap=qs('#latestEpisodes'); if(!wrap) return; try{ const eps=(await fetchEpisodes()).slice(0,3); wrap.innerHTML=eps.map(renderCard).join(''); injectJSONLD(seriesJSONLD()); }catch(e){ console.error(e); wrap.innerHTML='<p class="meta">Unable to load latest episodes.</p>'; }})();

// Episodes page
(async function(){ const list=qs('#episodes'); if(!list) return; try{ const all=await fetchEpisodes(); list.setAttribute('aria-busy','false'); renderList(all); const q=qs('#q'); q?.addEventListener('input', ()=>{ const s=q.value.trim().toLowerCase(); const filtered=!s? all : all.filter(ep => (ep.title||'').toLowerCase().includes(s) || (ep.summary||'').toLowerCase().includes(s) || (ep.content||'').toLowerCase().includes(s)); renderList(filtered); }); injectJSONLD(seriesJSONLD()); }catch(e){ console.error(e); list.innerHTML='<p class="meta">Unable to load episodes right now.</p>'; list.setAttribute('aria-busy','false'); } function renderList(items){ list.innerHTML=items.map(renderCard).join(''); }})();

// Episode detail
(async function(){ if(!qs('#title')) return; const params=new URLSearchParams(location.search); const id=params.get('id'); if(!id){ qs('#title').textContent='Episode not found'; return; } try{ const eps=await fetchEpisodes(); const ep=eps.find(e => (e.id||'')===id); if(!ep){ qs('#title').textContent='Episode not found'; return; } qs('#title').textContent=ep.title||'Untitled episode'; document.title=`${ep.title} • The Bedtime Scientist`; const meta=[]; if(ep.date) meta.push(fmtDate(ep.date)); if(ep.duration) meta.push(ep.duration); qs('#meta').textContent=meta.join(' • '); qs('#summary').textContent=ep.summary||''; if(qs('#transcript') && ep.content) qs('#transcript').innerHTML=ep.content; const audio=qs('#player'); if(ep.links?.audio){ audio.src=ep.links.audio; } else { audio.remove(); } const links=[]; if(ep.links?.web) links.push(a('Episode page',ep.links.web)); if(ep.links?.spotify) links.push(a('Spotify',ep.links.spotify)); if(ep.links?.apple) links.push(a('Apple',ep.links.apple)); if(ep.links?.buzzsprout) links.push(a('Buzzsprout',ep.links.buzzsprout)); if(links.length) qs('#links').innerHTML=links.join(' '); injectJSONLD(episodeJSONLD(ep)); }catch(e){ console.error(e); qs('#title').textContent='Error loading episode'; } function a(label,href){ return `<a href="${href}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`; }})();

function renderCard(ep){
  const date = ep.date ? fmtDate(ep.date) : '';
  const dur = ep.duration ? ` • ${ep.duration}` : '';
  const links = [
    ep.links?.web ? `<a href="${ep.links.web}" target="_blank" rel="noopener">Web</a>`:'',
    ep.links?.spotify ? `<a href="${ep.links.spotify}" target="_blank" rel="noopener">Spotify</a>`:'',
    ep.links?.apple ? `<a href="${ep.links.apple}" target="_blank" rel="noopener">Apple</a>`:'',
    ep.links?.buzzsprout ? `<a href="${ep.links.buzzsprout}" target="_blank" rel="noopener">Buzzsprout</a>`:''
  ].filter(Boolean).join(' · ');
  return `<article class="episode-card">
    <h3><a href="episode.html?id=${encodeURIComponent(ep.id)}">${escapeHtml(ep.title||'Untitled')}</a></h3>
    <p class="meta">${date}${dur}</p>
    <p>${escapeHtml(ep.summary||'')}</p>
    <p class="links">${links}</p>
  </article>`;
}
