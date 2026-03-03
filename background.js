chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== "OPEN_SAC_KANBAN") return;
  chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});
