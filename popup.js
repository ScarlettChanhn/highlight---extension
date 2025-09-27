document.addEventListener('DOMContentLoaded', function() {
  const highlightBtn = document.getElementById('highlightBtn');
  const addNoteBtn = document.getElementById('addNoteBtn');
  const deleteBtn = document.getElementById('deleteBtn');
  const clearBtn = document.getElementById('clearBtn');
  const colorSelect = document.getElementById('colorSelect');
  const noteInput = document.getElementById('noteInput');

  function sendMessage(action, callback) {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {action: action, color: colorSelect.value, note: noteInput.value.trim()},
          function(response) {
            if (chrome.runtime.lastError) {
              console.error('Error sending message:', chrome.runtime.lastError.message);
              alert('cannot connect to the content script. Please ensure the extension is properly installed and the page is fully loaded.');
            } else if (response && response.status === 'success') {
              callback && callback();
            } else if (response) {
              console.warn('Unexpected response:', response);
              alert('Operation failed. Please try again or check the selected content.');
            }
          });
      } else {
        alert('Cannot find the current tab. Please try again.');
      }
    });
  }

  highlightBtn.addEventListener('click', function() {
    const note = noteInput.value.trim();
    sendMessage("highlight", function() {
      noteInput.value = '';
    });
  });

  addNoteBtn.addEventListener('click', function() {
    const note = noteInput.value.trim();
    if (!note) {
      alert('Please enter a note.');
      return;
    }
    sendMessage("highlight", function() {
      noteInput.value = '';
    });
  });

  deleteBtn.addEventListener('click', function() {
    sendMessage("delete");
  });

  clearBtn.addEventListener('click', function() {
    sendMessage("clear");
  });
});