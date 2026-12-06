// app.js runs in the browser.
//
// The browser can't talk to the database directly. Instead, it uses fetch()
// to send a message to one of our Netlify Functions (in netlify/functions/),
// and the function talks to the database.
//
// "async" and "await" are needed whenever we talk to the server.
// "await" just means: wait for the server to answer before moving on.


// THEME: switch between light and dark mode

function toggleTheme() {
  document.body.classList.toggle("light");

  const button = document.getElementById("theme-button"); /* Added a button to toggle between light and dark themes for the website */
  if (document.body.classList.contains("light")) {
    button.textContent = "🌙 Dark mode"; /* Changed the button text to indicate the current theme mode */
  } else {
    button.textContent = "☀️ Light mode"; 
  }
}
// ITEMS: add, edit, delete, and display items in the list
async function loadItems() {
  const response = await fetch("/api/get-items"); /* Added a fetch request to get all items from the server and display them in the list */
  const items = await response.json();

  const list = document.getElementById("item-list");
  list.innerHTML = "";

  for (const item of items) { /* Added a loop to display each item in the list with its title, package, and edit/delete buttons */
    list.innerHTML += `
      <li>
        <span>${item.title}</span>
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
  const title = input.value.trim(); /* Added a trim() method to remove any leading or trailing whitespace from the input value before sending it to the server */
  const packageInput = document.getElementById("package_input"); /* Added a new input field for the user to select a package for their event */
  const event_package = packageInput.value;

  if (title === "") {
    alert("Please type the event name!"); /* Added a check to ensure the user types an event name before adding the item */
    return;
  }
  if (event_package === "") {
    alert("Please choose a package!"); /* Added a check to ensure the user selects a package before adding the item */
    return;
  }

  await fetch("/api/add-item", {
    method: "POST",
    body: JSON.stringify({ title: title, event_package: event_package }), /* Added a fetch request to send the new item data to the server for creation, including the title and selected package */
  });

  input.value = "";
  packageInput.value = "";
  loadItems();
}


// UPDATE: ask for a new title, then save it
async function editItem(id) {
  const newTitle = prompt("Enter the new event name:");
  if (newTitle === null || newTitle.trim() === "") { /* Added a check to ensure the new title is not empty or null before proceeding with the update */
    return;
  }
  const choice = prompt(
    "Choose the new package number:\n1 = Basic Party\n2 = Premium Event\n3 = Wedding Package\n4 = Custom" /* Added a prompt to ask the user to choose a new package for the event, with options 1-4 corresponding to different packages */
  )
  if (choice === null) {
    return;
  }
  const packages = ["Basic Party", "Premium Event", "Wedding Package", "Custom"]; /* Added an array of package names corresponding to the user's choice, which will be used to update the event's package in the database */
  const newPackage = packages[choice - 1]; /* Added a check to ensure the user's choice corresponds to a valid package, and if not, an alert is shown to prompt the user to choose a valid option */

  if (newPackage === undefined) {
    alert("Please type 1, 2, 3, or 4."); /* Added an alert to inform the user that they must choose a valid package option (1-4) if their input does not correspond to any of the available packages */
    return;
  }
  await fetch("/api/update-item", {
    method: "POST",
    body: JSON.stringify({ id: id, title: newTitle, event_package: newPackage }), /* Added a fetch request to send the updated item data to the server for updating, including the item's id, new title, and new package */
  });

  loadItems();
}


// DELETE: remove an item
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this?")) { /* Added a confirmation prompt to ensure the user really wants to delete the item before proceeding with the deletion */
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
