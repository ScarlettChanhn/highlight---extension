let tooltipCounter = 0;

chrome.runtime.onMessage.addListener(function(message, sender, sendResponse) {
  console.log('Received message:', message);
  if (message.action === "highlight") {
    const selection = window.getSelection();
    const selectedText = selection.toString();
    if (selectedText) {
      const range = selection.getRangeAt(0);
      const span = document.createElement('span');
      const highlightId = `highlight-${tooltipCounter++}`;
      span.className = 'highlight';
      span.id = highlightId;
      span.style.backgroundColor = message.color || 'yellow';
      span.dataset.note = message.note || '';
      range.surroundContents(span);

      chrome.storage.local.get(['highlights'], function(result) {
        const highlights = result.highlights || [];
        highlights.push({ id: highlightId, text: selectedText, color: message.color, note: message.note || '' });
        chrome.storage.local.set({ highlights: highlights });
      });

      if (message.note) {
        const tooltip = document.createElement('div');
        tooltip.id = `tooltip-${highlightId}`;
        tooltip.className = 'highlight-tooltip';
        tooltip.textContent = message.note;
        tooltip.style.position = 'absolute';
        tooltip.style.backgroundColor = '#333';
        tooltip.style.color = 'white';
        tooltip.style.padding = '5px 10px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.zIndex = '1000';
        tooltip.style.display = 'none';
        tooltip.style.opacity = '0';
        tooltip.style.transition = 'opacity 0.2s ease-in-out';
        document.body.appendChild(tooltip);

        span.addEventListener('mouseenter', function() {
          tooltip.style.display = 'block';
          setTimeout(() => { tooltip.style.opacity = '1'; }, 10);
        });
        span.addEventListener('mouseleave', function() {
          tooltip.style.opacity = '0';
          setTimeout(() => { tooltip.style.display = 'none'; }, 200);
        });
        span.addEventListener('mousemove', function(e) {
          tooltip.style.left = `${e.pageX + 10}px`;
          tooltip.style.top = `${e.pageY + 10}px`;
        });

        span.addEventListener('click', function() {
          const newNote = prompt('Edit note:', span.dataset.note);
          if (newNote !== null) {
            span.dataset.note = newNote;
            tooltip.textContent = newNote;
            chrome.storage.local.get(['highlights'], function(result) {
              const highlights = result.highlights || [];
              const highlight = highlights.find(h => h.id === highlightId);
              if (highlight) {
                highlight.note = newNote;
                chrome.storage.local.set({ highlights: highlights });
              }
            });
          }
        });
      }
    }
    sendResponse({status: "success"});
  } else if (message.action === "delete") {
    const selection = window.getSelection();
    if (selection.toString()) {
      const range = selection.getRangeAt(0);
      const selectedNode = range.commonAncestorContainer;
      const highlightSpan = selectedNode.nodeType === 1 ? selectedNode.closest('span.highlight') : selectedNode.parentElement.closest('span.highlight');
      if (highlightSpan && highlightSpan.classList.contains('highlight')) {
        const highlightId = highlightSpan.id;
        highlightSpan.outerHTML = highlightSpan.innerHTML;
        const tooltip = document.getElementById(`tooltip-${highlightId}`);
        if (tooltip) tooltip.remove();

        chrome.storage.local.get(['highlights'], function(result) {
          let highlights = result.highlights || [];
          highlights = highlights.filter(h => h.id !== highlightId);
          chrome.storage.local.set({ highlights: highlights });
        });
        sendResponse({status: "deleted"});
      } else {
        sendResponse({status: "no_highlight"});
      }
    } else {
      sendResponse({status: "no_selection"});
    }
  } else if (message.action === "clear") {
    document.querySelectorAll('span.highlight').forEach(span => {
      span.outerHTML = span.innerHTML;
    });
    document.querySelectorAll('div.highlight-tooltip').forEach(tooltip => {
      tooltip.remove();
    });
    chrome.storage.local.set({ highlights: [] });
    tooltipCounter = 0;
    sendResponse({status: "cleared"});
  }
  return true;
});

window.addEventListener('load', function() {
  console.log('Content script loaded, setting up highlights.');
  chrome.storage.local.get(['highlights'], function(result) {
    const highlights = result.highlights || [];
    highlights.forEach(highlight => {
      const regex = new RegExp(`(${highlight.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'g');
      document.body.innerHTML = document.body.innerHTML.replace(
        regex,
        `<span class="highlight" id="${highlight.id}" style="background-color: ${highlight.color}" data-note="${highlight.note || ''}">$1</span>`
      );
    });

    document.querySelectorAll('span.highlight').forEach(span => {
      if (span.dataset.note) {
        const tooltip = document.createElement('div');
        tooltip.id = `tooltip-${span.id}`;
        tooltip.className = 'highlight-tooltip';
        tooltip.textContent = span.dataset.note;
        tooltip.style.position = 'absolute';
        tooltip.style.backgroundColor = '#333';
        tooltip.style.color = 'white';
        tooltip.style.padding = '5px 10px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.zIndex = '1000';
        tooltip.style.display = 'none';
        tooltip.style.opacity = '0';
        tooltip.style.transition = 'opacity 0.2s ease-in-out';
        document.body.appendChild(tooltip);

        span.addEventListener('mouseenter', function() {
          tooltip.style.display = 'block';
          setTimeout(() => { tooltip.style.opacity = '1'; }, 10);
        });
        span.addEventListener('mouseleave', function() {
          tooltip.style.opacity = '0';
          setTimeout(() => { tooltip.style.display = 'none'; }, 200);
        });
        span.addEventListener('mousemove', function(e) {
          tooltip.style.left = `${e.pageX + 10}px`;
          tooltip.style.top = `${e.pageY + 10}px`;
        });

        span.addEventListener('click', function() {
          const newNote = prompt('Edit note:', span.dataset.note);
          if (newNote !== null) {
            span.dataset.note = newNote;
            tooltip.textContent = newNote;
            chrome.storage.local.get(['highlights'], function(result) {
              const highlights = result.highlights || [];
              const highlight = highlights.find(h => h.id === span.id);
              if (highlight) {
                highlight.note = newNote;
                chrome.storage.local.set({ highlights: highlights });
              }
            });
          }
        });
      }
    });
  });
});