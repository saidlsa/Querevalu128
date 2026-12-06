// app.js runs in the browser.
//
// The browser can't talk to the database directly. Instead, it uses fetch()
// to send a message to one of our Netlify Functions (in netlify/functions/),
// and the function talks to the database.
//
// "async" and "await" are needed whenever we talk to the server.
// "await" just means: wait for the server to answer before moving on.


// READ: get all the items from the server and show them on the page

function toggleTheme() {
  document.body.classList.toggle("light");

  const button = document.getElementById("theme-button");
  if (document.body.classList.contains("light")) {
    button.textContent = "🌙 Dark mode";
  } else {
    button.textContent = "☀️ Light mode";
  }
}

async function loadItems() {
  const response = await fetch("/api/get-items");
  const items = await response.json();

  const list = document.getElementById("item-list");
  list.innerHTML = "";

  for (const item of items) {
    list.innerHTML += `
      <li>
        <span>${item.title}</span>
        <span>Package: ${item.event_package}</span>
        <button class="edit-button" onclick="editItem(${item.id})">Edit</button>
        <button class="delete-button" onclick="deleteItem(${item.id})">Delete</button>
        <span class="package">Package: ${item.event_package}</span>
      </li>
    `;
  }
}


// CREATE: add a new item using the text in the input box
async function addItem() {
  const input = document.getElementById("title-input");
  const title = input.value;
  const packageInput = document.getElementById("package_input");
  const event_package = packageInput.value;

  if (title === "") {
    alert("Please type the event name!");
    return;
  }
  if (event_package === "") {
    alert("Please choose a package!");
    return;
  }

  await fetch("/api/add-item", {
    method: "POST",
    body: JSON.stringify({ title: title, event_package: event_package }),
  });

  input.value = "";
  packageInput.value = "";
  loadItems();
}


// UPDATE: ask for a new title, then save it
async function editItem(id) {
  const newTitle = prompt("Enter the new event name:");
  if (newTitle === null || newTitle === "") {
    return;
  }
  const choice = prompt(
    "Choose the new package number:\n1 = Basic Party\n2 = Premium Event\n3 = Wedding Package\n4 = Custom"
  )
  if (choice === null) {
    return;
  }
  const packages = ["Basic_Party", "Premium_Event", "Wedding_Package", "Custom"];
  const newPackage = packages[choice - 1];

  if (newPackage === undefined) {
    alert("Please type 1, 2, 3, or 4.");
    return;
  }
  await fetch("/api/update-item", {
    method: "POST",
    body: JSON.stringify({ id: id, title: newTitle, event_package: newPackage }),
  });

  loadItems();
}


// DELETE: remove an item
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this?")) {
    return;
  }

  await fetch("/api/delete-item", {
    method: "POST",
    body: JSON.stringify({ id: id }),
  });

  loadItems();
}


// Show the items as soon as the page opens
loadItems();
