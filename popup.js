// find start button by id
var startButton = document.getElementById("start");

// send message to background.js when start button is clicked
startButton.onclick = function () {
  chrome.runtime.sendMessage({ type: "scanTab" });
};

let scannedNames = [];

// listen on "end" message from background.js
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.type === "foundElements") {
    // display the scanned elements in the popup
    console.log("names", request.data);
    scannedNames = [...request.data];
    document.getElementById("output").textContent = request.data.join("\n");
  }
});

var rankingButton = document.getElementById("ranking");

rankingButton.onclick = async function () {
  console.log("rankingButton clicked", scannedNames);
  const apiUrl = "https://api.pssa.pl";
  const rankingFetch = await fetch(apiUrl, {
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method: "rankingi",
      params: [],
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  const ranking = await rankingFetch.json();
  const rankingId = ranking.result.find(
    (element) => element.nazwa === "PSSA OPEN"
  );
  const rankingOpen = await fetch(apiUrl, {
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method: "notowania",
      params: [rankingId.id],
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  const rankingOpenData = await rankingOpen.json();
  const notowaniaFetch = await fetch(apiUrl, {
    body: JSON.stringify({
      id: 1,
      jsonrpc: "2.0",
      method: "notowanie",
      params: [rankingOpenData.result[0].id],
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  const notowanie = await notowaniaFetch.json();
  const notowanieData = notowanie.result;

  //find names in ranking by imie i nazwisko
  // then make them a 3 element array with name, surname and licenseId
  //   get names from output
  const namesArray = scannedNames.map((name) => {
    const [nazwisko, ...rest] = name.split(" ");
    return {
      // handle case when there is more than 1 name
      // imie should be rest of the array
      imie: rest.join(" ").trim(),
      nazwisko: nazwisko,
    };
  });
  console.log("namesArray", namesArray);

  const rankingNames = notowanieData.filter((element) =>
    namesArray.find(
      (name) =>
        name.imie.startsWith(element.imie) && element.nazwisko === name.nazwisko
    )
  );
  console.log("rankingNames", { rankingNames, namesArray });
  const rankingNamesWithLicense = namesArray.map((element) => {
    const name = rankingNames.find(
      (name) => element.imie === name.imie && element.nazwisko === name.nazwisko
    );
    return {
      ...name,
      licencja: name.identyfikator,
    };
  });

  console.log("rankingNamesWithLicense", rankingNamesWithLicense);
  // send data to background.js
  chrome.runtime.sendMessage({
    type: "fillTab",
    data: rankingNamesWithLicense,
  });
};
