async function api(method, url) {
  try {
    const response = await fetch(url, { method });
    const data = await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Check that the app is running." } };
  }
}

const list = document.getElementById("items");
const message = document.getElementById("message");
const totalVotes = document.getElementById("total-votes");
const coffeeCount = document.getElementById("coffee-count");
let items = [];
let votingIds = new Set();

const coffeeDetails = {
  "Filter Kaapi": { description: "South Indian filter coffee · rich & comforting", icon: "filter-kaapi.svg", tag: "LOCAL FAVOURITE" },
  "Espresso": { description: "A bold, concentrated shot · intense & smooth", icon: "espresso.svg", tag: "THE CLASSIC" },
  "Cappuccino": { description: "Espresso, steamed milk & silky foam", icon: "cappuccino.svg", tag: "FOAM FAVOURITE" },
  "Cold Brew": { description: "Slow-steeped for hours · cool & mellow", icon: "cold-brew.svg", tag: "CHILLED PICK" },
  "Cafe Mocha": { description: "Espresso meets chocolate and milk", icon: "cafe-mocha.svg", tag: "SWEET SPOT" },
  "Iced Latte": { description: "Espresso and cold milk over ice", icon: "iced-latte.svg", tag: "COOL & CREAMY" }
};

function render() {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  const leaderHasVotes = sorted.length > 0 && sorted[0].votes > 0;
  list.replaceChildren();
  coffeeCount.textContent = String(items.length);
  totalVotes.textContent = String(items.reduce((sum, item) => sum + item.votes, 0));

  sorted.forEach((item, index) => {
    const details = coffeeDetails[item.name] || { description: "Find your next favourite cup.", icon: "espresso.svg", tag: "COFFEE PICK" };
    const li = document.createElement("li");
    li.className = "coffee-card" + (index === 0 && leaderHasVotes ? " leader" : "");

    const rank = document.createElement("span");
    rank.className = "rank";
    rank.textContent = String(index + 1).padStart(2, "0");

    const image = document.createElement("img");
    image.className = "coffee-icon";
    image.src = `/static/icons/${details.icon}`;
    image.alt = "";

    const info = document.createElement("div");
    info.className = "coffee-info";
    const name = document.createElement("h3");
    name.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = details.description;
    info.append(name, description);

    const voteInfo = document.createElement("div");
    voteInfo.className = "vote-info";
    const count = document.createElement("strong");
    count.className = "vote-count";
    count.textContent = String(item.votes);
    const label = document.createElement("span");
    label.textContent = item.votes === 1 ? "VOTE" : "VOTES";
    voteInfo.append(count, label);

    const button = document.createElement("button");
    button.className = "vote-button";
    button.type = "button";
    button.disabled = votingIds.has(item.id);
    button.setAttribute("aria-label", `Vote for ${item.name}`);
    button.textContent = votingIds.has(item.id) ? "Saving…" : "Vote +";
    button.addEventListener("click", () => vote(item.id));

    if (index === 0 && leaderHasVotes) {
      const badge = document.createElement("span");
      badge.className = "leader-badge";
      badge.textContent = "★ LEADING";
      info.appendChild(badge);
    }
    li.append(rank, image, info, voteInfo, button);
    list.appendChild(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");
  if (!result.ok || !Array.isArray(result.data)) {
    message.textContent = result.data?.error || "Could not load the coffee list. Please refresh.";
    message.className = "message error";
    return;
  }
  items = result.data;
  message.textContent = items.length ? "Pick a coffee and make your vote count." : "No coffees are available yet.";
  message.className = "message";
  render();
}

async function vote(id) {
  if (votingIds.has(id)) return;
  votingIds.add(id);
  render();
  message.textContent = "Saving your vote…";
  message.className = "message";
  const result = await api("POST", `/items/${id}/vote`);
  votingIds.delete(id);
  if (!result.ok) {
    message.textContent = result.data?.error || "Your vote could not be saved. Please try again.";
    message.className = "message error";
    render();
    return;
  }
  // Use the count returned by SQLite, never increment a browser-side count.
  items = items.map(item => item.id === result.data.id ? result.data : item);
  message.textContent = `Vote saved for ${result.data.name}. Thanks for weighing in!`;
  message.className = "message success";
  render();
}

loadItems();
