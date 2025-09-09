chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "scanTab") {
    // Get the active tab and inject content script to scan elements
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];

      // Ensure that the activeTab is valid before trying to execute the script
      if (activeTab) {
        chrome.scripting.executeScript({
          target: { tabId: activeTab.id },
          func: scanElements,
        });
      } else {
        console.error("No active tab found.");
      }
    });
    return true;
  }
});

function scanElements() {
  const elements = document.querySelectorAll("[data-id]");

  const elementData = Array.from(elements).map((element) =>
    element.childNodes[5]?.textContent.replace("SMS", "").trim()
  );

  // Send the found elements back to the popup
  chrome.runtime.sendMessage({ type: "foundElements", data: elementData });
}

function fillElementsInPage(data) {
  console.log(data, "data321");
}

async function fillElements(data) {
  const elements = document.querySelectorAll("[data-id]");
  console.log(elements, "elements");
  // 7th element of the childNodes is the trigger to show input modal
  for (const [index, element] of elements.entries()) {
    console.log("element", element, data[index]);
    element.childNodes[7].childNodes[0].click();
    console.log("clicked");
    await new Promise((resolve) => setTimeout(resolve, 1000)); // wait for modal to appear

    // get the input
    document.querySelectorAll(".form-control.input-sm")[0].value =
      data[index].pozycja;
    console.log("value set");
    // save the input
    document
      .querySelector(
        ".editable-buttons .btn.btn-primary.btn-sm.editable-submit"
      )
      .click();
    console.log("save clicked");
    await new Promise((resolve) => setTimeout(resolve, 1000)); // wait for save to complete

    // get the input with comments
    element.childNodes[9].childNodes[0].childNodes[0].click();
    console.log("comment clicked");

    await new Promise((resolve) => setTimeout(resolve, 1000)); // wait for modal to appear

    document.querySelectorAll(".form-control.input-sm")[0].value =
      data[index].licencja;

    console.log("licencja value set");

    document
      .querySelector(
        ".editable-buttons .btn.btn-primary.btn-sm.editable-submit"
      )
      .click();

    await new Promise((resolve) => setTimeout(resolve, 1000)); // wait for save to complete
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "fillTab") {
    console.log(message.data, "message.data");
    // Get the active tab and inject content script to scan elements
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];

      // Ensure that the activeTab is valid before trying to execute the script
      if (activeTab) {
        chrome.scripting.executeScript({
          target: { tabId: activeTab.id },
          func: fillElements,
          args: [message.data],
        });
      } else {
        console.error("No active tab found.");
      }
    });
    return true;
  }
});
