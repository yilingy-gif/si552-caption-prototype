"use strict";

const icons = {
  play: '<path d="m8 5 12 7-12 7z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  next: '<path d="m5 5 10 7-10 7zm13 0v14"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-7 1v4"/>',
  grip: '<path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke-width="3"/>',
  float: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M10 10h7v6h-7z"/>',
  dock: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M14 5v14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  down: '<path d="m6 10 6 6 6-6"/>',
  restart: '<path d="M4 11a8 8 0 1 1 1 6M4 5v6h6"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h1m-1 6h1m-1 6h1"/>',
  reply: '<path d="M20 11a7 7 0 0 1-7 7H5l2-3a7 7 0 1 1 13-4Z"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
  send: '<path fill="currentColor" stroke="none" d="M21.5 3.7c.5-.2 1 .3.8.8l-6.7 16.8c-.2.6-1 .6-1.3 0L11 13l-8.3-3.3c-.6-.2-.6-1 0-1.3l18.8-4.7ZM12 12l-1 1 2 .8 5.2-6.7L12 12Z"/>',
  edit: '<path d="m5 15 11-11 4 4L9 19l-5 1 1-5zm9-9 4 4"/>'
};

const get = (id) => document.getElementById(id);
const feed = get("feed");
const panel = get("caption-panel");
const meeting = get("meeting");
const reviewFeed = get("review-feed");
const palette = [["👏", "Clap"], ["👍", "Thumbs up"], ["❤️", "Heart"], ["😂", "Laugh"], ["😮", "Surprised"], ["🎉", "Celebrate"], ["❓", "Request clarification"]];
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

function paintIcon(node, name) {
  node.dataset.icon = name;
  const material = { mic: "mic", "mic-off": "mic_off", video: "videocam", "video-off": "videocam_off", captions: "closed_caption", interpretation: "sign_language", smile: "emoji_emotions" }[name];
  node.innerHTML = material
    ? `<img class="material-icon" src="icons/${material}.svg" alt="">`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function paintIcons(root) {
  $$("[data-icon]", root).forEach((element) => paintIcon(element, element.dataset.icon));
}

const moments = [
  { id: "welcome", summary: "Choose a direction and agree on deliverables for Friday’s critique.", author: "Taylor", time: "10:21", text: "We have a critique on Friday. Can we leave today with a direction for the campus refill shop and a clear list of what to make?" },
  { id: "status", summary: "Interviewees want the refill process to be easy to understand.", author: "Mei", time: "10:21", text: "The interviews are in the shared deck. Four students said they would try refilling if it was obvious how the process worked." },
  { id: "audience", summary: "Make the price easy to find on the poster.", author: "Sam", time: "10:21", text: "A few also assumed it would cost more. We should make the price easy to find on the first poster." },
  { id: "scope", summary: "Design a wordmark, a shop sign, and a bottle label.", author: "Taylor", time: "10:22", text: "The brief asks for a wordmark and two applications. I’m thinking a shop sign and a bottle label." },
  { id: "outline", summary: "Compare two wordmarks: a heavier sans-serif and an O with a refill loop.", author: "Sam", time: "10:22", text: "I have two wordmarks. One is a heavier sans-serif. The other has a little refill loop inside the O." },
  { id: "palette", summary: "Forest green works on the label, but the thin line disappears at actual size.", author: "Mei", time: "10:22", text: "I tested forest green and cream on the label. The green holds up well, but the thin line disappears at actual size." },
  { id: "interpreted", summary: "Try a heavier wordmark and print both versions at actual size.", author: "Alex", time: "10:23", text: "The smaller label needs a heavier wordmark. I can print the two versions at actual size for the critique.", editable: true, voicedBy: "Jordan" },
  { id: "print", summary: "Compare both wordmarks with a one-color print.", author: "Sam", time: "10:23", text: "Good call. I’ll put a one-color version next to both so we can see what survives without the green." },
  { id: "prompt", summary: "Choose which direction to develop for Friday and how to test it.", author: "Taylor", time: "10:24", text: "Which direction should we develop for Friday, and what would make the critique useful?" },
  { parent: "prompt", reply: { id: "alex-reply", author: "Alex", time: "10:24", text: "Let’s develop the heavier wordmark. We could show it on the shop sign and bottle label side by side." } },
  { parent: "prompt", reply: { id: "mei-reply", author: "Mei", time: "10:24", text: "Agreed. On the bottle, I’d use the refill loop as a small supporting symbol so the name stays easy to read." } },
  { id: "decision-source", summary: "Use the heavier wordmark and a separate refill-loop symbol.", author: "Taylor", time: "10:25", text: "Let’s bring the heavier wordmark to critique. Keep the refill loop as a separate symbol on the bottle label." },
  { id: "hierarchy", summary: "Put the shop name first and a short refill explanation below it.", author: "Mei", time: "10:25", text: "For the shop sign, I’ll start with the name, then a short line explaining how refills work." },
  { id: "price", summary: "Check whether the price per ounce is legible from several steps away.", author: "Sam", time: "10:26", text: "Can we include the price per ounce on that version? I’d like to see if people can spot it from a few steps away." },
  { id: "critique", summary: "Ask classmates what the shop does before presenting the brief.", author: "Taylor", time: "10:26", text: "Yes. Let’s ask people what the shop does before we explain the brief. That should tell us whether the sign is working." },
  { id: "workflow", summary: "Mei will prepare two comparable sign layouts by Thursday morning.", author: "Mei", time: "10:27", text: "I’ll have two sign layouts ready Thursday morning. I’ll use the same wording on both so we’re comparing the hierarchy." },
  { id: "files", summary: "Upload print exports by Thursday afternoon so Alex can bring them to class.", author: "Alex", time: "10:27", text: "Please put the print exports in the review folder by Thursday afternoon. I can bring them to class.", editable: true, voicedBy: "Jordan" },
  { id: "sam-task", summary: "Sam will export the sign and bottle-label mockups by Thursday at 5 pm.", author: "Sam", time: "10:28", text: "I’ll finish the wordmark and export the sign and bottle-label mockups by Thursday at five." },
  { id: "deck", summary: "Taylor will add interview quotes and two test questions to the deck.", author: "Taylor", time: "10:28", text: "I’ll add the interview quotes and our two test questions to the deck. We can use those to introduce the critique." },
  { id: "wrap", summary: "Mei will compare the color and one-color prints before sharing the signs.", author: "Mei", time: "10:29", text: "Sounds good. I’ll check the green and cream against the one-color print before I post the signs." }
];

let entries, step, current, composer, draft, counter, live, unread;
let playing = false;
let playbackTimer;
let streamingCaption = null;

function copyEntry(item) {
  return { ...item, replies: [], reactions: new Set() };
}

function entryMarkup(item, review = false) {
  const isCurrent = !review && item.id === current;
  const selected = !review && composer?.id === item.id;
  const editing = selected && composer.action === "edit";
  const replying = selected && composer.action === "reply";
  const showReplies = replying || (review && item.replies.length);
  const id = review ? `review-${item.id}` : `entry-${item.id}`;
  const edited = item.edited ? '<span class="tag">Edited</span>' : "";
  const active = isCurrent ? '<span class="current-label">Current</span>' : "";
  const text = !review && streamingCaption?.id === item.id ? visibleCaptionText() : item.text;
  const replies = showReplies ? `<div class="thread">${item.replies.map((reply) => `
    <div class="reply" id="${review ? "review" : "reply"}-${reply.id}" tabindex="-1">
      <div class="entry-meta"><strong>${reply.author}</strong><time>${reply.time}</time></div>
      <p class="entry-text">${escapeHtml(reply.text)}</p>
    </div>`).join("")}</div>` : "";
  const actions = review ? "" : `<div class="entry-actions">
    <button type="button" class="entry-action" data-entry="${item.id}" data-action="bookmark" aria-label="Bookmark caption" aria-pressed="${Boolean(item.bookmarked)}" title="${item.bookmarked ? "Remove bookmark" : "Bookmark caption"}"><span data-icon="star"></span></button>
    <button type="button" class="entry-action" data-entry="${item.id}" data-action="reply" aria-expanded="${replying}"><span data-icon="reply"></span>${item.replies.length ? `Replies (${item.replies.length})` : "Reply"}</button>
    <button type="button" class="entry-action" data-entry="${item.id}" data-action="react" aria-label="React to caption" aria-controls="reaction-picker" aria-expanded="false"><span data-icon="smile"></span>React</button>
    ${item.editable && item.author === "Alex" ? `<button type="button" class="entry-action" data-entry="${item.id}" data-action="edit" aria-expanded="${editing}"><span data-icon="edit"></span>Edit caption</button>` : ""}
    <span class="reaction-counts">${reactionCounts(item)}</span>
  </div>`;
  const saved = draft?.id === item.id && draft.action === composer?.action;
  const input = selected ? `<form class="inline-editor">
    <label class="sr-only" for="inline-text">${editing ? "Correct caption" : "Write a reply"}</label>
    <textarea id="inline-text" rows="2" placeholder="${editing ? "" : "Write a reply…"}" required>${escapeHtml(saved ? draft.text : editing ? item.text : "")}</textarea>
    <div class="editor-actions">
      <button type="button" class="icon-button" data-action="cancel" data-entry="${item.id}" aria-label="${editing ? "Cancel correction" : "Cancel reply"}" title="${editing ? "Cancel correction" : "Cancel reply"}"><span data-icon="close"></span></button>
      ${editing ? '<button class="button primary" type="submit">Save correction</button>' : '<button class="button primary send-reply" type="submit" aria-label="Send reply" title="Send reply"><span data-icon="send"></span></button>'}
    </div>
  </form>` : "";

  return `<article id="${id}" tabindex="-1" class="entry ${item.author.toLowerCase()} ${isCurrent ? "current" : ""} ${selected ? "selected" : ""}">
    <img class="avatar" src="portraits/${item.author.toLowerCase()}.jpg" alt="">
    <div><div class="entry-meta"><strong>${item.author}</strong><time>${item.time}</time>${edited}${active}</div><p class="entry-text">${escapeHtml(text)}</p>${actions}${replies}${input}</div>
  </article>`;
}

function reactionCounts(item) {
  return palette.filter(([, name]) => item.reactions.has(name)).map(([emoji, name]) =>
    `<span class="reaction-count" aria-label="${name}, 1 reaction" title="${name}">${emoji} 1</span>`
  ).join("");
}

function refreshLiveControls() {
  get("jump").hidden = live;
  $$(".tile").forEach((tile) => {
    const latest = entries.find((item) => item.id === current);
    const speaker = latest?.voicedBy || latest?.author;
    tile.classList.toggle("speaking", tile.dataset.person === speaker);
  });
}

function rememberDraft() {
  if (composer && get("inline-text")) {
    draft = { ...composer, text: get("inline-text").value };
  }
}

function renderFeed(focusSelector) {
  const top = feed.scrollTop;
  feed.innerHTML = entries.map((item) => entryMarkup(item)).join("");
  paintIcons(feed);
  updateCaptionEmphasis();
  feed.scrollTop = live ? feed.scrollHeight : top;
  if (focusSelector) {
    const element = $(focusSelector, feed);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "nearest" });
  }
  refreshLiveControls();
}

function updateCaptionEmphasis() {
  let age = 0;
  for (const item of entries.slice().reverse()) {
    const row = get(`entry-${item.id}`);
    const isCurrent = age === 0;
    row.classList.toggle("current", isCurrent);
    row.dataset.captionAge = String(Math.min(age, 4));
    if (!isCurrent) $(".current-label", row)?.remove();
    age += 1;
  }
}

function addEntry(item) {
  entries.push(copyEntry(item));
  current = item.id;
  feed.insertAdjacentHTML("beforeend", entryMarkup(entries.at(-1)));
  paintIcons(feed.lastElementChild);
  updateCaptionEmphasis();
  if (live) feed.scrollTop = feed.scrollHeight;
  refreshLiveControls();
}

function updateUnread() {
  get("unread").hidden = !unread;
  get("toggle-captions").setAttribute("aria-label", unread ? "Captions, unread reply" : "Captions");
}

function announce(message) {
  get("announcement").textContent = message;
}

function appendReply(item, reply) {
  item.replies.push(reply);
  if (panel.hidden && reply.author !== "Alex") {
    unread = true;
    updateUnread();
  }
  const entry = get(`entry-${item.id}`);
  const button = $("[data-action=reply]", entry);
  button.lastChild.textContent = `Replies (${item.replies.length})`;
  if (composer?.id === item.id && composer.action === "reply") {
    const thread = $(".thread", entry);
    thread.insertAdjacentHTML("beforeend", `<div class="reply"><div class="entry-meta"><strong>${reply.author}</strong><time>${reply.time}</time></div><p class="entry-text">${escapeHtml(reply.text)}</p></div>`);
  }
}

function visibleCaptionText() {
  return streamingCaption.words.slice(0, streamingCaption.shown).join("");
}

function updateStreamingCaption(text) {
  const entry = get(`entry-${streamingCaption.id}`);
  $(".entry-text", entry).textContent = text;
  if (live && !panel.hidden) feed.scrollTop = feed.scrollHeight;
}

function finishStreamingCaption() {
  if (!streamingCaption) return;
  updateStreamingCaption(streamingCaption.words.join(""));
  streamingCaption = null;
}

function queuePlayback() {
  clearTimeout(playbackTimer);
  if (streamingCaption) {
    const lastWord = streamingCaption.words[streamingCaption.shown - 1].trimEnd();
    const pause = /[.!?]$/.test(lastWord) ? 330 : /[,;:]$/.test(lastWord) ? 170 : 0;
    playbackTimer = setTimeout(() => {
      streamingCaption.shown += 1;
      if (streamingCaption.shown === streamingCaption.words.length) finishStreamingCaption();
      else updateStreamingCaption(visibleCaptionText());
      queuePlayback();
    }, 290 + pause);
  } else if (playing && step < moments.length) {
    playbackTimer = setTimeout(advanceMeeting, 800);
  } else {
    playing = false;
  }
  updatePlayback();
}

function advanceMeeting(animate = true) {
  finishStreamingCaption();
  if (step >= moments.length) {
    queuePlayback();
    return;
  }
  const moment = moments[step++];
  if (moment.reply) {
    appendReply(entries.find((item) => item.id === moment.parent), moment.reply);
  } else {
    const words = animate ? moment.text.match(/\S+\s*/g) : null;
    if (words?.length > 1) streamingCaption = { id: moment.id, words, shown: 1 };
    addEntry(moment);
  }
  queuePlayback();
}

function stopPlayback() {
  clearTimeout(playbackTimer);
  playing = false;
}

function updatePlayback() {
  const button = get("play");
  const icon = playing ? "pause" : "play";
  if (button.firstElementChild.dataset.icon !== icon) {
    button.lastElementChild.textContent = playing ? "Pause meeting" : "Play meeting";
    paintIcon(button.firstElementChild, icon);
  }
  get("advance").disabled = step === moments.length;
  get("play").disabled = step === moments.length && !streamingCaption;
}

feed.addEventListener("scroll", () => {
  if (panel.hidden || meeting.hidden || composer) return;
  live = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 14;
  refreshLiveControls();
});

feed.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-entry]");
  if (!button) return;
  const { action, entry: id } = button.dataset;
  const item = entries.find((entry) => entry.id === id);
  if (action === "bookmark") {
    item.bookmarked = !item.bookmarked;
    button.setAttribute("aria-pressed", String(item.bookmarked));
    button.title = item.bookmarked ? "Remove bookmark" : "Bookmark caption";
    announce(item.bookmarked ? "Caption bookmarked for the meeting summary." : "Bookmark removed.");
    return;
  }
  if (action === "react") {
    openReactions(button, item);
    return;
  }

  if (action === "cancel" || (composer?.id === id && composer.action === action)) {
    draft = null;
    const previousAction = composer.action;
    composer = null;
    renderFeed(`[data-entry="${id}"][data-action="${previousAction}"]`);
    return;
  }

  rememberDraft();
  if (action === "edit" && streamingCaption?.id === id) {
    finishStreamingCaption();
    if (playing) queuePlayback();
    else stopPlayback();
  }
  composer = { id, action };
  live = false;
  renderFeed("#inline-text");
});

feed.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = get("inline-text").value.trim();
  if (!text || !composer) return;
  const { id, action } = composer;
  const item = entries.find((entry) => entry.id === id);
  if (action === "edit") {
    item.text = text;
    item.edited = true;
    announce("Caption corrected.");
  } else {
    item.replies.push({ id: `user-reply-${++counter}`, author: "Alex", time: displayTime(), text });
    announce("Reply posted.");
  }
  draft = null;
  if (action === "edit") composer = null;
  renderFeed(action === "edit" ? `[data-entry="${id}"][data-action="edit"]` : "#inline-text");
});

function displayTime() {
  return entries.at(-1)?.time || "10:24";
}

get("jump").addEventListener("click", () => {
  rememberDraft();
  composer = null;
  live = true;
  renderFeed();
  feed.focus({ preventScroll: true });
});

function setPanel(open) {
  const top = feed.scrollTop;
  panel.hidden = !open;
  meeting.classList.toggle("panel-closed", !open);
  get("toggle-captions").setAttribute("aria-expanded", String(open));
  if (open) {
    unread = false;
    if (meeting.classList.contains("floating") && panel.style.getPropertyValue("--float-left")) {
      const { left, top } = panel.getBoundingClientRect();
      placeCaptions(left, top);
    }
    feed.scrollTop = live ? feed.scrollHeight : top;
  }
  updateUnread();
}

get("toggle-captions").addEventListener("click", () => setPanel(panel.hidden));
get("close-captions").addEventListener("click", () => {
  setPanel(false);
  get("toggle-captions").focus();
});

function setCaptionPosition(position) {
  const top = feed.scrollTop;
  const floating = position === "float";
  meeting.classList.toggle("floating", floating);
  meeting.classList.toggle("bottom-captions", position === "bottom");
  get("caption-position").value = position;
  const header = get("caption-move");
  header.tabIndex = floating ? 0 : -1;
  header.title = floating ? "Drag or use arrow keys to move captions" : "";
  if (floating && !panel.hidden && panel.style.getPropertyValue("--float-left")) {
    const { left, top } = panel.getBoundingClientRect();
    placeCaptions(left, top);
  }
  const button = get("float");
  const label = floating ? "Dock captions" : "Float captions";
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-pressed", String(floating));
  button.title = label;
  paintIcon(button.firstElementChild, floating ? "dock" : "float");
  feed.scrollTop = live ? feed.scrollHeight : top;
}

get("float").addEventListener("click", () => setCaptionPosition(meeting.classList.contains("floating") ? "dock" : "float"));
get("caption-position").addEventListener("change", (event) => setCaptionPosition(event.target.value));

function setSettings(open) {
  get("settings").hidden = !open;
  get("settings-button").setAttribute("aria-expanded", String(open));
  (open ? get("close-settings") : get("settings-button")).focus();
}
get("settings-button").addEventListener("click", () => setSettings(get("settings").hidden));
get("close-settings").addEventListener("click", () => setSettings(false));
get("font-size").addEventListener("input", (event) => panel.style.setProperty("--caption-size", `${event.target.value}px`));
get("font-family").addEventListener("change", (event) => panel.style.setProperty("--caption-font", event.target.value));
const captionColors = [
  ["White on dark gray", "#f0f0f0", "#262626"], ["Black on white", "#101216", "#ffffff"],
  ["White on slate", "#ffffff", "#405467"], ["Ink on cyan", "#0c2633", "#d2f4fc"],
  ["White on navy", "#ffffff", "#182f5e"], ["Yellow on black", "#ffe66a", "#161618"],
  ["White on burgundy", "#ffffff", "#671b32"], ["Ink on pink", "#351627", "#ffdfed"]
];
const swatches = get("caption-swatches");
const customText = get("custom-caption-text");
const customBackground = get("custom-caption-background");
const contrastStatus = get("caption-contrast-status");
const minimumCaptionContrast = 4.5;

function colorChannels(hex) {
  return hex.slice(1).match(/.{2}/g).map((channel) => Number.parseInt(channel, 16));
}

function colorLuminance(hex) {
  const [red, green, blue] = colorChannels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(text, background) {
  const [first, second] = [colorLuminance(text), colorLuminance(background)];
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function mixColors(first, second, amount) {
  const other = colorChannels(second);
  return `#${colorChannels(first).map((channel, index) =>
    Math.round(channel + (other[index] - channel) * amount).toString(16).padStart(2, "0")
  ).join("")}`;
}

function captionAgeColors(text, background) {
  const preferredFade = 0.445;
  let safe = 0;
  let limit = preferredFade;
  if (contrastRatio(mixColors(text, background, limit), background) >= minimumCaptionContrast) safe = limit;
  else {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const blend = (safe + limit) / 2;
      if (contrastRatio(mixColors(text, background, blend), background) >= minimumCaptionContrast) safe = blend;
      else limit = blend;
    }
  }
  let previous = text;
  let previousContrast = contrastRatio(text, background);
  return [0.47, 0.76, 1].map((factor) => {
    const color = mixColors(text, background, safe * factor);
    const ratio = contrastRatio(color, background);
    if (ratio >= minimumCaptionContrast && ratio <= previousContrast) {
      previous = color;
      previousContrast = ratio;
    }
    return previous;
  });
}

function applyCaptionPalette(text, background, selected = null) {
  const [recent, older, oldest] = captionAgeColors(text, background);
  const tint = mixColors(background, text, 0.05);
  const highlight = background === "#ffffff" && contrastRatio(text, tint) >= minimumCaptionContrast ? tint : background;
  const lightSurface = colorLuminance(background) > colorLuminance(text);
  const actionFill = [mixColors(background, text, 0.14), mixColors(background, lightSurface ? "#ffffff" : "#000000", 0.18), background]
    .find((color) => contrastRatio(text, color) >= minimumCaptionContrast);
  const accent = ["#8abaff", "#1456a1", text].find((color) =>
    contrastRatio(color, background) >= minimumCaptionContrast && contrastRatio(color, highlight) >= minimumCaptionContrast
  );
  const properties = {
    "--caption-color": text, "--caption-background": background, "--caption-highlight": highlight,
    "--caption-accent": accent, "--caption-age-2": recent, "--caption-age-3": older, "--caption-age-4": oldest,
    "--caption-action-fill": actionFill
  };
  for (const [name, value] of Object.entries(properties)) panel.style.setProperty(name, value);
  const menu = get("reaction-picker");
  for (const name of ["--caption-color", "--caption-background", "--caption-action-fill"]) {
    menu.style.setProperty(name, properties[name]);
  }
  panel.classList.toggle("light-caption-surface", lightSurface);
  $$("button", swatches).forEach((option) => option.setAttribute("aria-pressed", String(option === selected)));
}

swatches.innerHTML = captionColors.map(([name, color, background], index) =>
  `<button type="button" aria-label="${name}" aria-pressed="${index === 0}" data-color="${index}" style="color:${color};background:${background}">Aa</button>`
).join("");
swatches.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const [, color, background] = captionColors[Number(button.dataset.color)];
  applyCaptionPalette(color, background, button);
  customText.value = color;
  customBackground.value = background;
  contrastStatus.textContent = "";
});

get("apply-caption-colors").addEventListener("click", () => {
  const ratio = contrastRatio(customText.value, customBackground.value);
  if (ratio < minimumCaptionContrast) {
    contrastStatus.textContent = "Choose a lighter and darker pair with at least 4.5:1 contrast.";
    return;
  }
  applyCaptionPalette(customText.value, customBackground.value);
  contrastStatus.textContent = `Colors applied. Text contrast is ${ratio.toFixed(2)}:1.`;
});

function toggleMedia(button, activeLabel, inactiveLabel, activeIcon, inactiveIcon) {
  const active = button.getAttribute("aria-pressed") === "true";
  button.setAttribute("aria-pressed", String(!active));
  button.lastElementChild.textContent = active ? inactiveLabel : activeLabel;
  paintIcon(button.firstElementChild, active ? inactiveIcon : activeIcon);
  return !active;
}

get("mute").addEventListener("click", () => {
  const muted = toggleMedia(get("mute"), "Unmute", "Mute", "mic-off", "mic");
  paintIcon($(".tile.alex [data-icon]"), muted ? "mic-off" : "mic");
});
get("camera").addEventListener("click", () => {
  const on = toggleMedia(get("camera"), "Stop video", "Start video", "video", "video-off");
  $(".tile.alex").classList.toggle("camera-off", !on);
});

get("advance").addEventListener("click", () => advanceMeeting());
get("play").addEventListener("click", () => {
  if (playing) stopPlayback();
  else {
    playing = true;
    if (streamingCaption) queuePlayback();
    else advanceMeeting();
  }
  updatePlayback();
});

const outcomes = [
  { id: "decision", text: "Develop the heavier wordmark for critique", details: "Use the refill loop as a supporting symbol on the bottle label.", sources: ["alex-reply", "mei-reply"] },
  { id: "action-item", text: "Export the sign and bottle-label mockups", details: "Sam · Thursday at 5 pm", sources: ["sam-task"] }
];

function sourceEntry(id) {
  for (const entry of entries) {
    if (entry.id === id) return entry;
    const reply = entry.replies.find((item) => item.id === id);
    if (reply) return reply;
  }
}

function closeSources(control, returnFocus = false) {
  const button = $(".source-button", control);
  $(".source-box", control).hidden = true;
  button.setAttribute("aria-expanded", "false");
  control.dataset.pinned = "false";
  if (returnFocus) button.focus();
}

function showSources(control) {
  $$(".source-control", get("summary")).forEach((other) => {
    if (other !== control) closeSources(other, $(".source-box", other).contains(document.activeElement));
  });
  const box = $(".source-box", control);
  box.hidden = false;
  box.style.removeProperty("--source-shift");
  const bounds = box.getBoundingClientRect();
  box.style.setProperty("--source-shift", `${Math.max(0, 8 - bounds.left)}px`);
  $(".source-button", control).setAttribute("aria-expanded", "true");
}

function summaryCard(id, title, details, sources) {
  return `<article class="outcome">
    <div class="outcome-copy"><h4>${escapeHtml(title)}</h4>${details ? `<p>${escapeHtml(details)}</p>` : ""}</div>
    <div class="outcome-sources" aria-label="Sources">
      ${sources.map((source) => `<div class="source-control" data-pinned="false">
        <button class="source-button" type="button" aria-label="View original contribution by ${source.author}" aria-expanded="false" aria-controls="${id}-${source.id}-source"><img src="portraits/${source.author.toLowerCase()}.jpg" alt=""></button>
        <div id="${id}-${source.id}-source" class="source-box" hidden>
          <button type="button" class="source-item" data-source="${source.id}"><strong>${source.author}</strong> · ${source.time}<span>${escapeHtml(source.text)}</span><span class="source-jump">Jump to transcript</span></button>
        </div>
      </div>`).join("")}
    </div>
  </article>`;
}

function bindSourcePreview(control) {
  const trigger = $(".source-button", control);
  control.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") showSources(control);
  });
  control.addEventListener("pointerleave", () => {
    if (control.dataset.pinned !== "true" && !control.contains(document.activeElement)) closeSources(control);
  });
  control.addEventListener("focusout", (event) => {
    if (!control.contains(event.relatedTarget) && control.dataset.pinned !== "true" && !control.matches(":hover")) closeSources(control);
  });
  trigger.addEventListener("click", () => {
    if (control.dataset.pinned === "true") closeSources(control);
    else {
      control.dataset.pinned = "true";
      showSources(control);
    }
  });
}

function bookmarkTitle(text) {
  const [sentence] = text.trim().split(/(?<=[.!?])\s+/);
  if (sentence.length <= 112) return sentence;
  return `${sentence.slice(0, 112).replace(/\s+\S*$/, "")}…`;
}

function renderSummary() {
  for (const outcome of outcomes) {
    get(outcome.id).innerHTML = summaryCard(outcome.id, outcome.text, outcome.details, outcome.sources.map(sourceEntry).filter(Boolean));
  }
  const bookmarks = entries.filter((entry) => entry.bookmarked);
  get("bookmarked-section").hidden = bookmarks.length === 0;
  get("bookmarked-moments").innerHTML = bookmarks.map((entry) =>
    summaryCard(`bookmark-${entry.id}`, entry.edited ? bookmarkTitle(entry.text) : entry.summary, `${entry.author} · ${entry.time}`, [entry])
  ).join("");
  $$(".source-control", get("summary")).forEach(bindSourcePreview);
}

get("summary").addEventListener("click", (event) => {
  const source = event.target.closest("[data-source]");
  if (!source) return;
  const target = get(`review-${source.dataset.source}`);
  if (!target) return;
  closeSources(source.closest(".source-control"));
  $(".source-focus", reviewFeed)?.classList.remove("source-focus");
  target.classList.add("source-focus");
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "nearest" });
});

document.addEventListener("click", (event) => {
  $$(".source-control", get("summary")).forEach((control) => {
    if (!control.contains(event.target)) closeSources(control);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  $$(".source-control", get("summary")).forEach((control) => {
    if (!$(".source-box", control).hidden) closeSources(control, control.contains(document.activeElement));
  });
});

get("end").addEventListener("click", () => {
  stopPlayback();
  finishStreamingCaption();
  while (step < moments.length) advanceMeeting(false);
  closeReactions();
  setInterpretationMenu(false);
  meeting.hidden = true;
  get("summary").hidden = false;
  $(".demo-controls").hidden = true;
  reviewFeed.innerHTML = entries.map((item) => entryMarkup(item, true)).join("");
  paintIcons(reviewFeed);
  renderSummary();
  get("restart").focus();
  window.scrollTo(0, 0);
});

function reset() {
  stopPlayback();
  streamingCaption = null;
  entries = [];
  step = counter = 0;
  live = true;
  current = null;
  composer = draft = null;
  unread = false;
  meeting.hidden = false;
  get("summary").hidden = true;
  $(".demo-controls").hidden = false;
  $(".tile.alex").classList.remove("camera-off");
  get("camera").setAttribute("aria-pressed", "true");
  get("camera").lastElementChild.textContent = "Stop video";
  paintIcon(get("camera").firstElementChild, "video");
  get("mute").setAttribute("aria-pressed", "true");
  get("mute").lastElementChild.textContent = "Unmute";
  paintIcon(get("mute").firstElementChild, "mic-off");
  paintIcon($(".tile.alex [data-icon]"), "mic-off");
  panel.style.removeProperty("--float-left");
  panel.style.removeProperty("--float-top");
  panel.style.removeProperty("--float-width");
  panel.style.removeProperty("--float-height");
  setCaptionPosition("float");
  if (!get("settings").hidden) get("settings").hidden = true;
  get("settings-button").setAttribute("aria-expanded", "false");
  closeReactions();
  handRaised = false;
  $(".tile.alex").classList.remove("hand-raised");
  delete $(".tile.alex").dataset.reaction;
  setInterpretationMenu(false);
  setInterpreter(true);
  setPanel(get("always-captions").checked);
  renderFeed();
  updatePlayback();
}

get("restart").addEventListener("click", () => {
  reset();
  get("advance").focus();
  window.scrollTo(0, 0);
});


const picker = get("reaction-picker");
let reactionAnchor, reactionEntry, handRaised = false, reactionTimer;

function renderReactions() {
  get("emoji-options").innerHTML = palette.map(([emoji, name]) => {
    const pressed = reactionEntry ? ` aria-pressed="${reactionEntry.reactions.has(name)}"` : "";
    return `<button type="button" data-reaction="${name}" aria-label="${name}" title="${name}"${pressed}>${emoji}</button>`;
  }).join("");
  get("raise-hand").hidden = Boolean(reactionEntry);
  get("raise-hand").setAttribute("aria-pressed", String(handRaised));
  get("raise-hand").textContent = handRaised ? "✋ Lower Hand" : "✋ Raise Hand";
}

function positionReactions() {
  if (!reactionAnchor || !reactionAnchor.isConnected) return closeReactions();
  const rect = reactionAnchor.getBoundingClientRect();
  const box = picker.getBoundingClientRect();
  picker.style.left = `${Math.max(8, Math.min(innerWidth - box.width - 8, rect.left))}px`;
  const above = rect.top - box.height - 7;
  picker.style.top = `${above >= 7 ? above : Math.min(innerHeight - box.height - 8, rect.bottom + 7)}px`;
}

function openReactions(anchor, item = null) {
  if (reactionAnchor === anchor) {
    closeReactions(true);
    return;
  }
  closeReactions();
  setInterpretationMenu(false);
  reactionAnchor = anchor;
  reactionEntry = item;
  picker.classList.toggle("caption-reaction-picker", Boolean(item));
  picker.hidden = false;
  anchor.setAttribute("aria-expanded", "true");
  renderReactions();
  positionReactions();
  $("button", picker).focus({ preventScroll: true });
}

function closeReactions(returnFocus = false) {
  if (!reactionAnchor) return;
  reactionAnchor.setAttribute("aria-expanded", "false");
  if (returnFocus) reactionAnchor.focus({ preventScroll: true });
  picker.hidden = true;
  reactionAnchor = reactionEntry = null;
}

get("reactions").addEventListener("click", (event) => openReactions(event.currentTarget));
picker.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const tile = $(".tile.alex");
  if (button.id === "raise-hand") {
    handRaised = !handRaised;
    tile.classList.toggle("hand-raised", handRaised);
    announce(handRaised ? "Hand raised." : "Hand lowered.");
  } else {
    const name = button.dataset.reaction;
    if (reactionEntry) {
      const item = reactionEntry;
      const wasOn = item.reactions.delete(name);
      if (!wasOn) item.reactions.add(name);
      $(".reaction-counts", get(`entry-${item.id}`)).innerHTML = reactionCounts(item);
      announce(`${name} reaction ${wasOn ? "removed" : "added"}.`);
    } else {
      const emoji = palette.find(([, label]) => label === name)[0];
      tile.dataset.reaction = emoji;
      clearTimeout(reactionTimer);
      reactionTimer = setTimeout(() => delete tile.dataset.reaction, 4500);
      announce(`${name} reaction sent.`);
    }
  }
  closeReactions(true);
});

function setInterpretationMenu(open) {
  get("interpretation").setAttribute("aria-expanded", String(open));
  get("interpretation-menu").hidden = !open;
}

function setInterpreter(watch) {
  get("interpreter-window").hidden = !watch;
  get("watch-asl").setAttribute("aria-pressed", String(watch));
  if (watch) fitInterpreter();
}

get("interpretation").addEventListener("click", () => {
  closeReactions();
  setInterpretationMenu(get("interpretation-menu").hidden);
});
function selectInterpretation(watch) {
  setInterpreter(watch);
  setInterpretationMenu(false);
  get("interpretation").focus();
}
get("watch-asl").addEventListener("click", () => selectInterpretation(true));
get("hide-asl").addEventListener("click", () => selectInterpretation(false));
get("close-interpreter").addEventListener("click", () => selectInterpretation(false));

const interpreter = get("interpreter-window");
const moveInterpreter = get("interpreter-move");
const stage = $(".stage");
const stageFooter = $(".stage-footer", stage);
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function placeInterpreter(x, y) {
  const windowBounds = interpreter.getBoundingClientRect();
  interpreter.style.left = `${clamp(x, 6, stage.clientWidth - windowBounds.width - 6)}px`;
  interpreter.style.top = `${clamp(y, 6, stageFooter.offsetTop - windowBounds.height - 6)}px`;
  interpreter.style.right = "auto";
  interpreter.style.bottom = "auto";
}

function fitInterpreter() {
  if (interpreter.hidden || meeting.hidden) return;
  interpreter.style.setProperty("--interpreter-max-height", `${stageFooter.offsetTop - 12}px`);
  if (interpreter.style.left) placeInterpreter(interpreter.offsetLeft, interpreter.offsetTop);
}

function handleDrag(handle, onMove) {
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    const move = onMove(event);
    handle.setPointerCapture(event.pointerId);
    handle.addEventListener("pointermove", move);
    handle.addEventListener("lostpointercapture", () => handle.removeEventListener("pointermove", move), { once: true });
  });
}

const moveCaptions = get("caption-move");
function placeCaptions(left, top) {
  const { width, height } = panel.getBoundingClientRect();
  panel.style.setProperty("--float-left", `${clamp(left, 8, innerWidth - width - 8)}px`);
  panel.style.setProperty("--float-top", `${clamp(top, 8, innerHeight - height - 8)}px`);
}

handleDrag(moveCaptions, (event) => {
  const { left, top } = panel.getBoundingClientRect();
  return (next) => {
    if (!meeting.classList.contains("floating")) return;
    placeCaptions(left + next.clientX - event.clientX, top + next.clientY - event.clientY);
  };
});
moveCaptions.addEventListener("keydown", (event) => {
  if (event.target !== moveCaptions || !meeting.classList.contains("floating")) return;
  const delta = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
  if (!delta) return;
  event.preventDefault();
  const { left, top } = panel.getBoundingClientRect();
  placeCaptions(left + delta[0], top + delta[1]);
});

handleDrag(moveInterpreter, (event) => {
  const { offsetLeft, offsetTop } = interpreter;
  return (next) => placeInterpreter(offsetLeft + next.clientX - event.clientX, offsetTop + next.clientY - event.clientY);
});
moveInterpreter.addEventListener("keydown", (event) => {
  if (event.target !== moveInterpreter) return;
  const delta = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
  if (!delta) return;
  event.preventDefault();
  placeInterpreter(interpreter.offsetLeft + delta[0], interpreter.offsetTop + delta[1]);
});

const resizeHandle = get("panel-resize");
function resizePanel(width) {
  const max = Math.min(560, meeting.clientWidth * .47);
  const size = clamp(width, 290, max);
  const top = feed.scrollTop;
  meeting.style.setProperty("--panel-width", `${size}px`);
  resizeHandle.setAttribute("aria-valuemax", String(max));
  resizeHandle.setAttribute("aria-valuenow", String(size));
  feed.scrollTop = live ? feed.scrollHeight : top;
}
handleDrag(resizeHandle, (event) => {
  const width = panel.offsetWidth;
  return (next) => resizePanel(width + event.clientX - next.clientX);
});
resizeHandle.addEventListener("keydown", (event) => {
  const width = panel.offsetWidth;
  const sizes = { ArrowLeft: width + 24, ArrowRight: width - 24, Home: 290, End: 560 };
  if (!(event.key in sizes)) return;
  event.preventDefault();
  resizePanel(sizes[event.key]);
});

function resizedBounds(edge, bounds, dx, dy, limits, minWidth, minHeight) {
  let { left, top, right, bottom } = bounds;
  if (edge.includes("w")) left = clamp(left + dx, limits.left, right - minWidth);
  if (edge.includes("e")) right = clamp(right + dx, left + minWidth, limits.right);
  if (edge.includes("n")) top = clamp(top + dy, limits.top, bottom - minHeight);
  if (edge.includes("s")) bottom = clamp(bottom + dy, top + minHeight, limits.bottom);
  return { left, top, width: right - left, height: bottom - top };
}

function resizeFloatingPanel(edge, bounds, dx, dy) {
  const limits = { left: 8, top: 8, right: innerWidth - 8, bottom: innerHeight - 8 };
  const { left, top, width, height } = resizedBounds(edge, bounds, dx, dy, limits, Math.min(292, innerWidth - 16), Math.min(240, innerHeight - 16));
  const scroll = feed.scrollTop;
  panel.style.setProperty("--float-width", `${width}px`);
  panel.style.setProperty("--float-height", `${height}px`);
  placeCaptions(left, top);
  feed.scrollTop = live ? feed.scrollHeight : scroll;
}

function resizeFloatingInterpreter(edge, bounds, dx, dy) {
  const stageBounds = stage.getBoundingClientRect();
  const limits = { left: stageBounds.left + 6, top: stageBounds.top + 6, right: stageBounds.right - 6, bottom: stageBounds.top + stageFooter.offsetTop - 6 };
  const { left, top, width, height } = resizedBounds(edge, bounds, dx, dy, limits, Math.min(152, stageBounds.width - 12), 104);
  interpreter.style.setProperty("--interpreter-width", `${width}px`);
  interpreter.style.setProperty("--interpreter-height", `${height}px`);
  placeInterpreter(left - stageBounds.left, top - stageBounds.top);
}

function bindWindowResize(windowElement, resize) {
  for (const handle of $$("[data-resize]", windowElement)) {
    handleDrag(handle, (event) => {
      const bounds = windowElement.getBoundingClientRect();
      return (next) => resize(handle.dataset.resize, bounds, next.clientX - event.clientX, next.clientY - event.clientY);
    });
  }
  $("[data-resize=se]", windowElement).addEventListener("keydown", (event) => {
    const delta = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[event.key];
    if (!delta) return;
    event.preventDefault();
    resize("se", windowElement.getBoundingClientRect(), ...delta);
  });
}

bindWindowResize(panel, resizeFloatingPanel);
bindWindowResize(interpreter, resizeFloatingInterpreter);
new ResizeObserver(fitInterpreter).observe(stage);

window.addEventListener("resize", () => {
  closeReactions();
  fitInterpreter();
  if (meeting.classList.contains("floating") && !panel.hidden && panel.style.getPropertyValue("--float-left")) {
    const { left, top } = panel.getBoundingClientRect();
    placeCaptions(left, top);
  }
  if (live && !panel.hidden) feed.scrollTop = feed.scrollHeight;
});
feed.addEventListener("scroll", () => {
  if (reactionEntry) closeReactions();
});

document.addEventListener("click", (event) => {
  const path = event.composedPath();
  if (reactionAnchor && !path.includes(picker) && !path.includes(reactionAnchor)) closeReactions();
  if (!get("interpretation-menu").hidden && !get("interpretation").parentElement.contains(event.target)) setInterpretationMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!picker.hidden) closeReactions(true);
  else if (!get("interpretation-menu").hidden) {
    setInterpretationMenu(false);
    get("interpretation").focus();
  } else if (!get("settings").hidden) setSettings(false);
});

paintIcons(document);
applyCaptionPalette(captionColors[0][1], captionColors[0][2], $("button", swatches));
reset();
