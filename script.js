const cfg = window.WEDDING_CONFIG || {};
const $ = (id) => document.getElementById(id);
const eventList = $("event-list");
const rsvpEvents = $("rsvp-events");

if (cfg.bride && cfg.groom) document.title = `${cfg.bride} & ${cfg.groom} | Wedding`;
document.querySelector(".hero h1").innerHTML = `<span>${cfg.bride || "[Bride's Name]"}</span><em>&</em><span>${cfg.groom || "[Groom's Name]"}</span>`;
document.querySelector(".date-line").innerHTML = `${cfg.weddingDate ? new Date(cfg.weddingDate).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}) : "[Wedding Date]"} <i>·</i> ${cfg.city || "[City, State]"}`;
$("map-link").href = cfg.mapUrl || "https://maps.google.com";
document.querySelector(".venue-card h3").textContent = cfg.venueName || "[Main Venue Name]";
document.querySelector(".venue-card div:nth-child(2) p").textContent = cfg.venueAddress || "[Full venue address]";
document.querySelector(".venue-date").textContent = cfg.weddingDate ? new Date(cfg.weddingDate).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}) : "[Wedding Date]";

(cfg.events || []).forEach((event, i) => {
  const card = document.createElement("article");
  card.className = "event-card";
  card.innerHTML = `<span class="event-number">0${i+1} / CELEBRATION</span><h3></h3><p class="event-date"></p><p class="event-time"></p><p class="event-venue"></p><p class="event-description"></p>`;
  card.querySelector("h3").textContent = event.name;
  card.querySelector(".event-date").textContent = event.date;
  card.querySelector(".event-time").textContent = event.time;
  card.querySelector(".event-venue").textContent = event.venue;
  card.querySelector(".event-description").textContent = event.description;
  eventList.appendChild(card);
  const label = document.createElement("label");
  label.innerHTML = `<input type="checkbox" name="events" value=""><span></span>`;
  label.querySelector("input").value = event.id;
  label.querySelector("span").textContent = `${event.name} — ${event.date}`;
  rsvpEvents.appendChild(label);
});

function updateCountdown(){
  const target = new Date(cfg.weddingDate).getTime();
  if (!cfg.weddingDate || Number.isNaN(target)) return;
  let diff = Math.max(0, target - Date.now());
  const values = [Math.floor(diff/86400000), Math.floor(diff/3600000)%24, Math.floor(diff/60000)%60, Math.floor(diff/1000)%60];
  ["days","hours","minutes","seconds"].forEach((id,i)=>$(id).textContent=String(values[i]).padStart(2,"0"));
}
updateCountdown(); setInterval(updateCountdown,1000);

// Royal invitation opening and gentle reveal animations.
const intro = $("intro-screen");
$("open-invitation").addEventListener("click", () => {
  intro.classList.add("closed");
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
  // Browsers require a guest gesture before audio can play.
  startMusic();
});
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
}), {threshold: 0.12});
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

const audio = $("wedding-audio");
const musicButton = $("music-toggle");
async function startMusic() {
  try { await audio.play(); musicButton.setAttribute("aria-pressed", "true"); musicButton.innerHTML = '♫ <span>Pause music</span>'; }
  catch { musicButton.setAttribute("aria-pressed", "false"); musicButton.innerHTML = '♫ <span>Play music</span>'; }
}
musicButton.addEventListener("click", async () => {
  if (audio.paused) await startMusic();
  else { audio.pause(); musicButton.setAttribute("aria-pressed", "false"); musicButton.innerHTML = '♫ <span>Play music</span>'; }
});

const menu = document.querySelector(".menu-toggle");
menu.addEventListener("click",()=>{const nav=document.querySelector(".nav-links");const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
document.querySelectorAll(".nav-links a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav-links").classList.remove("open")));

$("rsvp-form").addEventListener("submit", async (e)=>{
  e.preventDefault();
  const status=$("form-status");
  const form=e.currentTarget;
  const data=new FormData(form);
  const selected=data.getAll("events");
  if(!selected.length){status.textContent="Please select at least one celebration.";return;}
  if(!cfg.rsvpEndpoint){status.textContent="The RSVP form is designed. Add your Google Apps Script URL in config.js to activate submissions.";return;}
  const payload={name:data.get("name"),phone:data.get("phone"),email:data.get("email"),guestCount:data.get("guestCount"),events:selected,message:data.get("message"),submittedAt:new Date().toISOString()};
  const btn=form.querySelector("button");btn.disabled=true;btn.textContent="Sending...";
  try{
    await fetch(cfg.rsvpEndpoint,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
    status.textContent="Thank you! Your RSVP has been submitted.";
    form.reset();
  }catch(err){status.textContent="We couldn't submit your response. Please try again or contact the family.";}
  finally{btn.disabled=false;btn.textContent="Send my RSVP";}
});
